// The home page's dark and gold look, for the agent pages.
export const fonts = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Manrope:wght@400;500;600;700&display=swap";

export const css = `
body{background:#0d0f12;color:#f4efe6;font-family:Manrope,system-ui,sans-serif}
.ag{width:min(960px,92vw);margin:0 auto;padding:32px 0 80px}
.ag h1,.ag h2{font-family:'Cormorant Garamond',Georgia,serif;font-weight:500;line-height:1.1}
.ag h1{font-size:44px;margin:40px 0 8px}
.ag h2{font-size:28px}
.ag a{color:inherit;text-decoration:none}
.ag .muted{color:#9a948a}
.ag .top{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}
.ag form{max-width:400px;display:grid;gap:18px;margin-top:28px}
.ag label{display:grid;gap:8px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#c8a56a;font-weight:600}
.ag input,.ag select,.ag textarea{min-width:0;background:#15181d;border:1px solid rgba(244,239,230,.18);border-radius:10px;padding:14px 16px;color:#f4efe6;font:500 15px Manrope,sans-serif}
.ag button{background:#c8a56a;color:#0d0f12;border:0;border-radius:999px;padding:14px 26px;font:600 14px Manrope,sans-serif;cursor:pointer}
.ag button:disabled{opacity:.6}
.ag button.plain{background:none;color:#f4efe6;border:1px solid rgba(244,239,230,.35)}
.ag form.wide{max-width:640px}
.ag .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:18px}
.ag label.check{display:flex;align-items:center;gap:10px}
.ag label.check input{accent-color:#c8a56a;padding:0}
.ag fieldset{border:1px solid rgba(244,239,230,.18);border-radius:10px;padding:16px;display:flex;flex-wrap:wrap;gap:16px;min-width:0}
.ag legend{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#c8a56a;font-weight:600;padding:0 6px}
.ag fieldset input[type=file]{width:100%}
.ag .photo{display:grid;gap:8px;justify-items:center}
.ag .photo img{width:140px;height:100px;object-fit:cover;border-radius:8px}
.ag .actions{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-top:8px}
.ag a.button{background:#c8a56a;color:#0d0f12;border-radius:999px;padding:10px 22px;font-weight:600}
.ag .error{color:#ff9d8a}
.ag ul{list-style:none;padding:0;margin-top:20px}
.ag li{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:20px 0;border-bottom:1px solid rgba(244,239,230,.12)}
`;
