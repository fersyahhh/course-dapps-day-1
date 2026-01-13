// Html
const connectBtn = document.getElementById("connectBtn");
const statusEl = document.getElementById("status");
const addressEl = document.getElementById("address");
const networkEl = document.getElementById("network");
const balanceEl = document.getElementById("balance");
const name = document.getElementById("name");
const nim = document.getElementById("nim");
const handlingText = document.getElementById("handling-text");

// Avalanche Fuji Testnet chainId (hex)
const AVALANCHE_FUJI_CHAIN_ID = "0xa869";

function formatAvaxBalance(balanceWei) {
  const balance = parseInt(balanceWei, 16);
  console.log({ balance });
  return (balance / 1e18).toFixed(4);
}

async function connectWallet() {
  if (typeof window.ethereum === "undefined") {
    handlingText.textContent =
      "Core Wallet tidak terdeteksi. Silakan install Core Wallet.";
    handlingText.style.color = "red";
    setTimeout(() => {
      handlingText.textContent = "";
    }, 2000);
    return;
  }

  console.table("window.ethereum", window.ethereum);

  try {
    statusEl.textContent = "Connecting...";

    // Request wallet accounts
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    // Function shorting address
    function shortAddress(address) {
      if (!address) return "";
      const start = address.slice(0, 6);
      const end = address.slice(-4);

      return `${start}...${end}`;
    }

    // Change address if user change account
    window.ethereum.on("accountsChanged", (accounts) => {
      if (accounts.length === 0) {
        address = null;
        addressEl.textContent = "";
      } else {
        address = accounts[0];
        addressEl.textContent = shortAddress(address);
        handlingText.textContent = "Akun telah diubah.";
        handlingText.style.color = "#66ff00";
        setTimeout(() => {
          handlingText.textContent = "";
        }, 1500);
      }
    });

    window.ethereum.on("chainChanged", () => {
      window.location.reload();
    });

    let address = accounts[0];
    addressEl.textContent = shortAddress(address);
    console.log({ address });

    // Get chainId
    const chainId = await window.ethereum.request({
      method: "eth_chainId",
    });
    console.log({ chainId });

    if (chainId !== AVALANCHE_FUJI_CHAIN_ID) {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: AVALANCHE_FUJI_CHAIN_ID }],
      });
    }

    if (chainId === AVALANCHE_FUJI_CHAIN_ID) {
      connectBtn.disabled = true;
      connectBtn.style.backgroundColor = "#D3D3D3";
      networkEl.textContent = "Avalanche Fuji Testnet";
      statusEl.textContent = "Connected ✅";
      statusEl.style.color = "#4cd137";
      name.textContent = "Ferdi Apriansyah Abdullah";
      nim.textContent = "251011400610";

      // Get AVAX balance
      const balanceWei = await window.ethereum.request({
        method: "eth_getBalance",
        params: [address, "latest"],
      });

      console.log({ balanceWei });

      balanceEl.textContent = formatAvaxBalance(balanceWei);
    } else {
      networkEl.textContent = "Wrong Network ❌";
      statusEl.textContent = "Please switch to Avalanche Fuji";
      statusEl.style.color = "#fbc531";
      addressEl.textContent = "";
      balanceEl.textContent = "-";
      handlingText.textContent =
        "Silakan ganti jaringan ke Avalanche Fuji Testnet.";
      handlingText.style.color = "red";
      setTimeout(() => {
        handlingText.textContent = "";
      }, 1500);
    }
  } catch (error) {
    console.error(error);
    statusEl.textContent = "Connection Failed ❌";
    addressEl.textContent = "";
    handlingText.textContent = "Gagal terhubung ke Core Wallet.";
    handlingText.style.color = "red";
    setTimeout(() => {
      handlingText.textContent = "";
    }, 1500);
  }
}

connectBtn.addEventListener("click", connectWallet);
