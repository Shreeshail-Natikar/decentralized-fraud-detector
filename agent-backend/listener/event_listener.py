import os
import pickle
import time
import json
from dotenv import load_dotenv
from web3 import Web3, Account
from web3.middleware import geth_poa_middleware

# --- Configuration & Initialization ---
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '../.env'))

# Environment Variables
RPC_URL = os.getenv("RPC_URL")
AGENT_PRIVATE_KEY = os.getenv("AGENT_PRIVATE_KEY")
AGENT_ADDRESS = os.getenv("AGENT_ADDRESS")
TOKEN_ADDRESS = os.getenv("TOKEN_ADDRESS")
CONTROL_ADDRESS = os.getenv("CONTROL_ADDRESS")
RISK_THRESHOLD = float(os.getenv("RISK_THRESHOLD", 0.85))
POLL_INTERVAL = int(os.getenv("POLL_INTERVAL_SECONDS", 5))

# ABI Paths (relative to the listener script)
TOKEN_ABI_PATH = '../blockchain/build/contracts/Token.json'
CONTROL_ABI_PATH = '../blockchain/build/contracts/ControlContract.json'
MODEL_PATH = os.path.join(os.path.dirname(__file__), '../ml_model/model_checkpoint.pkl')

# --- Web3 Setup ---
try:
    w3 = Web3(Web3.HTTPProvider(RPC_URL))
    w3.middleware_onion.inject(geth_poa_middleware, layer=0) 
    
    if not w3.is_connected():
        raise ConnectionError("Failed to connect to RPC node.")
        
    print(f"🔗 Connected to Ethereum node: {w3.client_version}")
    
except Exception as e:
    print(f"❌ Error: Not connected to the Ethereum node. Check RPC_URL. Detail: {e}")
    exit()

# --- Load Model and ABIs ---
try:
    with open(MODEL_PATH, 'rb') as f:
        ML_MODEL = pickle.load(f)
    print("🧠 ML Model successfully loaded.")
except Exception as e:
    print(f"❌ Error loading ML model: {e}")
    ML_MODEL = None
    
def load_contract(address, abi_path):
    """Utility to load a contract instance from its address and ABI path."""
    try:
        abs_abi_path = os.path.join(os.path.dirname(__file__), abi_path)
        with open(abs_abi_path, 'r') as f:
            contract_json = json.load(f)
            abi = contract_json['abi']
        
        return w3.eth.contract(address=address, abi=abi)
    except FileNotFoundError:
        print(f"⚠️ Warning: Contract ABI not found at {abs_abi_path}. Please deploy contracts first.")
        return None
    except ValueError as e:
        if "is not a valid HexBytes" in str(e):
            print(f"⚠️ Warning: {address} is a placeholder. Please update .env after contract deployment.")
            return None
        raise e

TOKEN_CONTRACT = load_contract(TOKEN_ADDRESS, TOKEN_ABI_PATH)
CONTROL_CONTRACT = load_contract(CONTROL_ADDRESS, CONTROL_ABI_PATH)

# --- Utility Function for Feature Engineering (ML Model Input) ---
def get_features_for_tx(log):
    """
    Extracts features for the ML model from a transaction log.
    In a real app, this would involve historical lookups.
    """
    amount = log['args']['value'] / 10**18  # Convert wei to token value
    
    # Simulate a feature: time_since_last_tx (dummy)
    time_since_last_tx = 5.0 
    
    return [amount, time_since_last_tx]

# --- Transaction Execution Function ---
def freeze_transfer(recipient_address):
    """
    Signs and sends a transaction to the ControlContract to freeze a transfer.
    """
    print(f"   >>> Attempting to freeze transfer to: {recipient_address}...")
    try:
        # Build the transaction to call the freezeTransfer method
        tx = CONTROL_CONTRACT.functions.freezeTransfer(recipient_address).build_transaction({
            'from': AGENT_ADDRESS,
            'nonce': w3.eth.get_transaction_count(AGENT_ADDRESS),
            'gas': 300000, # Sufficient gas limit
            'gasPrice': w3.eth.gas_price
        })

        # Sign the transaction with the Agent's private key
        signed_tx = Account.sign_transaction(tx, AGENT_PRIVATE_KEY)

        # Send the transaction
        tx_hash = w3.eth.send_raw_transaction(signed_tx.rawTransaction)
        print(f"   ✅ Freeze TX SENT! Hash: {w3.to_hex(tx_hash)}")
        print(f"   (Monitor this transaction on a block explorer for confirmation.)")

    except Exception as e:
        if "private key not provided" in str(e) or "private key must be a 32 byte" in str(e):
            print("   ❌ FREEZE FAILED: Agent private key is a placeholder or invalid.")
        elif "insufficient funds" in str(e):
            print("   ❌ FREEZE FAILED: Agent wallet has insufficient funds (ETH) to pay for gas.")
        else:
            print(f"   ❌ FREEZE FAILED: {e}")

# --- Event Handler ---
def handle_event(event):
    """Process a single event, run ML prediction, and take action."""
    
    # Check if we have both contracts and the model to continue
    if not all([TOKEN_CONTRACT, CONTROL_CONTRACT, ML_MODEL]):
        print("   Skipping event processing (missing contract/model setup).")
        return

    # 1. Extract features and run ML prediction
    features = get_features_for_tx(event)
    risk_score = ML_MODEL.predict_proba([features])[0][1].round(4)
    is_risky = risk_score >= RISK_THRESHOLD 

    to_address = event['args']['to']
    
    print("-" * 70)
    print(f"🔔 NEW TRANSFER (Block: {event['blockNumber']})")
    print(f"  FROM: {event['args']['from']}")
    print(f"  TO:   {to_address}")
    print(f"  VALUE: {event['args']['value'] / 10**18} Tokens")
    print(f"  FRAUD RISK SCORE: {risk_score} (Threshold: {RISK_THRESHOLD})")
    
    if is_risky:
        print("🚨 ACTION: HIGH RISK - ATTEMPTING TO FREEZE TRANSFER!")
        freeze_transfer(to_address)
    else:
        print("✅ ACTION: Low Risk - Transaction Cleared.")
    print("-" * 70)


def log_loop(poll_interval):
    """The main loop for checking new events."""
    last_block = w3.eth.block_number
    
    while True:
        try:
            if not TOKEN_CONTRACT:
                print("Token Contract not loaded. Waiting for configuration...")
                time.sleep(poll_interval)
                continue
                
            # Get logs from the last checked block up to the latest block
            new_logs = w3.eth.get_logs(
                {
                    'fromBlock': last_block + 1,
                    'toBlock': 'latest',
                    'address': TOKEN_ADDRESS
                }
            )
            
            # Decode logs into Transfer events
            decoded_events = [TOKEN_CONTRACT.events.Transfer().process_log(log) for log in new_logs]
            
            for event in decoded_events:
                handle_event(event)
            
            # Update the last block checked
            current_block = w3.eth.block_number
            if current_block > last_block:
                last_block = current_block
                
        except Exception as e:
            # Handle Web3 errors (e.g., node connection issue)
            print(f"‼️ Listener Loop Error: {e}")

        time.sleep(poll_interval)


if __name__ == "__main__":
    print("Starting Decentralized Fraud Detector Agent...")
    log_loop(POLL_INTERVAL)