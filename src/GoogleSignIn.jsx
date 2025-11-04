import { useEffect, useState } from "react";

function App() {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [message, setMessage] = useState("");

  useEffect(() => {
    /* Initialize Google Identity */
    window.google.accounts.id.initialize({
      client_id: "149556294799-0nrvpvjuud49tre74fd8upqe64glv7bo.apps.googleusercontent.com",
      callback: handleCredentialResponse,
    });

    /* Render the Sign-In button */
    window.google.accounts.id.renderButton(document.getElementById("signInDiv"), {
      theme: "outline",
      size: "large",
    });
  }, []);

  async function handleCredentialResponse(credentialResponse) {
    try {
      setStatus("loading");
      setMessage("Signing you in...");

      const idToken = credentialResponse.credential;
      console.log("Google ID Token:", idToken);

      // 🔥 Call your AWS Lambda backend
      const response = await fetch("https://nzr7umplye.execute-api.eu-central-1.amazonaws.com/firstgoogletoken/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: idToken }),

      });

      if (!response.ok) {
        throw new Error("Backend error: " + response.statusText);
      }

      const result = await response.json();
      console.log("Login successful:", result);

      setUser(result.user);
      setStatus("success");
      setMessage("🎉 Login successful!");
    } catch (err) {
      console.error("Login failed:", err);
      setStatus("error");
      setMessage("❌ Login failed. Please try again.");
    }
  }

  return (
    <div style={{ fontFamily: "sans-serif", textAlign: "center", marginTop: "80px" }}>
      <h2>Google OAuth Login</h2>

      {!user && (
        <div>
          <div id="signInDiv"></div>
          {status === "loading" && <p>⏳ {message}</p>}
          {status === "error" && <p style={{ color: "red" }}>{message}</p>}
        </div>
      )}

      {user && (
        <div style={{ marginTop: "30px" }}>
          <h3 style={{ color: "green" }}>{message}</h3>
          <p>Welcome, <strong>{user.name}</strong></p>
          <p>Email: {user.email}</p>
          <button
            onClick={() => {
              setUser(null);
              setStatus("idle");
              setMessage("");
              window.google.accounts.id.prompt(); // show Google prompt again
            }}
            style={{
              marginTop: "15px",
              padding: "8px 16px",
              borderRadius: "6px",
              backgroundColor: "#4285F4",
              color: "white",
              border: "none",
              cursor: "pointer",
            }}
          >
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
