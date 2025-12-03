import { useEffect, useState } from "react";
import apiList from "../data/apis.json";

export default function ApiMonitor() {
  const [apis, setApis] = useState(
    apiList.map((api) => ({
      ...api,
      status: "pending",
      statusDescription: "Checking...",
    }))
  );

  // Function to ping each API
  const checkApis = async () => {
    const updated = await Promise.all(
      apis.map(async (api) => {
        try {
          // When url is incorrect
          if (!api.link.startsWith("http")) {
            return {
              ...api,
              status: "failed",
              statusDescription: "Invalid API link",
            };
          }
          const url = api.link + "health";
          const response = await fetch(url, { method: "GET" });
          
          //   get the body and check
          const body = await response.json();

          // Check if service is up
          if (response.ok && body.data.status === "Up") {
            return {
              ...api,
              status: "good",
              statusDescription: body.data.message,
            };
            // if service is not up
          } else if (response.ok && body.data.status == "Down") {
            return {
              ...api,
              status: "failed",
              statusDescription: body.data.message,
            };
          }
          else{
            return {
              ...api,
              status: "failed",
              statusDescription: "Service is critically down",
            };
          }
        } catch (error) {
          return {
            ...api,
            status: "failed",
            statusDescription: "Service unreachable",
          };
        }
      })
    );

    setApis(updated);
  };

  // call APIs every 10 seconds
  useEffect(() => {
    checkApis(); // initial check
    const interval = setInterval(checkApis, 300000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="page-container">
      <h1 className="page-title">API Monitor</h1>

      <div className="card-wrapper">
        {apis.map((api, index) => (
          <div className="card-grid" key={index}>
            <div className="card">
              <h3 className="card-title">{api.name}</h3>

              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  marginTop: 30,
                }}
              >
                {api.status === "pending" && (
                  <div className="status-icon icon-warning">⏳</div>
                )}

                {api.status === "good" && (
                  <div className="status-icon icon-success">✓</div>
                )}

                {api.status === "failed" && (
                  <div className="status-icon icon-danger">!</div>
                )}
              </div>

              <p className="card-desc">{api.statusDescription}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
