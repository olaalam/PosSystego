// utils/qzSecurity.js
import qz from "qz-tray";

const QZ_API = "https://bcknd.systego.net/api/admin/qztray";

// Same place axiosInstance uses for the token
const authHeaders = () => {
  const token =
    sessionStorage.getItem("token") || localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const getText = async (url, options = {}) => {
  const res = await fetch(url, {
    ...options,
    headers: { ...authHeaders(), ...options.headers },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`QZ request failed (${res.status}): ${url}`);
  return (await res.text()).trim();
};

let isReady = false;

export const setupQzSecurity = () => {
  if (isReady) return;
  isReady = true;

  // 1) Certificate
  qz.security.setCertificatePromise((resolve, reject) => {
    getText(`${QZ_API}/cert`).then(resolve).catch(reject);
  });

  // Must be the same algorithm the backend signs with
  qz.security.setSignatureAlgorithm("SHA512");

  // 2) Signature
  qz.security.setSignaturePromise((toSign) => (resolve, reject) => {
    getText(`${QZ_API}/sign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: toSign }),
    })
      .then(resolve)
      .catch(reject);
  });
};