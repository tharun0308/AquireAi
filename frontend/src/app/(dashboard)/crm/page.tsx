"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Globe, Check, X, RefreshCw, Loader2, Link2, Unlink, Zap, Database } from "lucide-react";
import toast from "react-hot-toast";
import { crmApi } from "@/lib/api";

const CRM_META: Record<string, { color: string; bg: string; desc: string }> = {
  hubspot:    { color:"text-orange-400", bg:"bg-orange-500/10", desc:"Sync contacts, deals & companies from HubSpot CRM automatically." },
  salesforce: { color:"text-blue-400",   bg:"bg-blue-500/10",   desc:"Enterprise-grade sync with Salesforce Sales Cloud & Marketing Cloud." },
  zoho:       { color:"text-red-400",    bg:"bg-red-500/10",    desc:"Connect Zoho CRM for leads, contacts and pipeline management." },
};

export default function CRMPage() {
  const [integrations, setIntegrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState<string | null>(null);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [apiKeyInputs, setApiKeyInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    crmApi.integrations().then(r => setIntegrations(r.data))
      .catch(() => setIntegrations([
        { id:"hubspot",    name:"HubSpot",    status:"connected",    synced_leads:142, last_sync:"2024-11-28T10:30:00Z" },
        { id:"salesforce", name:"Salesforce", status:"disconnected", synced_leads:0,   last_sync:null },
        { id:"zoho",       name:"Zoho CRM",   status:"disconnected", synced_leads:0,   last_sync:null },
      ]))
      .finally(() => setLoading(false));
  }, []);

  const sync = async (id: string) => {
    setSyncing(id);
    try {
      const r = await crmApi.syncHubspot();
      toast.success(`Synced! ${r.data.leads_imported} new leads imported.`);
      setIntegrations(prev => prev.map(i => i.id === id ? { ...i, last_sync: new Date().toISOString(), synced_leads: i.synced_leads + r.data.leads_imported } : i));
    } catch { toast.error("Sync failed. Please reconnect."); }
    finally { setSyncing(null); }
  };

  const connect = async (id: string) => {
    const key = apiKeyInputs[id];
    if (!key) { toast.error("Please enter your API key"); return; }
    setConnecting(id);
    try {
      await (id === "hubspot" ? crmApi.connectHubspot({ api_key: key }) :
             id === "salesforce" ? crmApi.connectSalesforce({ client_id: key, client_secret: "" }) :
             crmApi.connectZoho({ client_id: key }));
      setIntegrations(prev => prev.map(i => i.id === id ? { ...i, status: "connected" } : i));
      toast.success(`${id} connected successfully!`);
      setApiKeyInputs(prev => ({ ...prev, [id]: "" }));
    } catch { toast.error("Connection failed. Check your API key."); }
    finally { setConnecting(null); }
  };

  const disconnect = async (id: string, name: string) => {
    if (!confirm(`Disconnect ${name}?`)) return;
    try {
      await crmApi.disconnect(id);
      setIntegrations(prev => prev.map(i => i.id === id ? { ...i, status: "disconnected", synced_leads: 0 } : i));
      toast.success(`${name} disconnected.`);
    } catch { toast.error("Failed to disconnect."); }
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">CRM Integrations</h1>
        <p className="text-zinc-500 text-sm">Connect your existing CRM to sync leads and contacts automatically.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label:"Connected CRMs",      val: integrations.filter(i=>i.status==="connected").length, icon: Link2,    color:"text-emerald-400" },
          { label:"Total Leads Synced",  val: integrations.reduce((a,i)=>a+i.synced_leads,0),        icon: Database, color:"text-indigo-400"  },
          { label:"Auto-Sync Active",    val: integrations.filter(i=>i.status==="connected").length > 0 ? "Yes" : "No", icon: Zap, color:"text-yellow-400" },
        ].map(({ label, val, icon: Icon, color }) => (
          <div key={label} className="glass rounded-2xl p-4 text-center">
            <Icon className={`w-5 h-5 ${color} mx-auto mb-2`} />
            <div className="text-2xl font-bold">{val}</div>
            <div className="text-xs text-zinc-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* CRM Cards */}
      <div className="space-y-4">
        {loading ? (
          Array.from({length:3}).map((_,i) => <div key={i} className="glass rounded-2xl h-36 animate-pulse" />)
        ) : integrations.map((crm, idx) => {
          const meta = CRM_META[crm.id] || { color:"text-zinc-400", bg:"bg-zinc-500/10", desc:"" };
          const connected = crm.status === "connected";
          return (
            <motion.div key={crm.id} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay: idx*0.1 }}
              className={`glass rounded-2xl p-5 border ${connected ? "border-emerald-500/20" : "border-zinc-800"}`}>
              <div className="flex flex-col md:flex-row md:items-center gap-4">
                {/* Logo / name */}
                <div className="flex items-center gap-3 flex-1">
                  <div className={`w-12 h-12 rounded-xl ${meta.bg} flex items-center justify-center`}>
                    <Globe className={`w-6 h-6 ${meta.color}`} />
                  </div>
                  <div>
                    <div className="font-bold flex items-center gap-2">
                      {crm.name}
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${connected ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-zinc-800 text-zinc-500 border-zinc-700"}`}>
                        {connected ? "● Connected" : "○ Disconnected"}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 mt-0.5">{meta.desc}</p>
                    {connected && (
                      <p className="text-xs text-zinc-600 mt-0.5">
                        {crm.synced_leads} leads synced · Last sync: {crm.last_sync ? new Date(crm.last_sync).toLocaleString() : "Never"}
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  {connected ? (
                    <>
                      <button onClick={() => sync(crm.id)} disabled={syncing === crm.id}
                        className="flex items-center gap-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 px-3 py-2 rounded-xl text-sm font-medium transition-colors">
                        {syncing === crm.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                        Sync Now
                      </button>
                      <button onClick={() => disconnect(crm.id, crm.name)}
                        className="flex items-center gap-1.5 bg-zinc-800 hover:bg-red-500/10 border border-zinc-700 hover:border-red-500/30 text-zinc-400 hover:text-red-400 px-3 py-2 rounded-xl text-sm transition-colors">
                        <Unlink className="w-3.5 h-3.5" /> Disconnect
                      </button>
                    </>
                  ) : (
                    <div className="flex items-center gap-2">
                      <input
                        value={apiKeyInputs[crm.id] || ""}
                        onChange={e => setApiKeyInputs(prev => ({ ...prev, [crm.id]: e.target.value }))}
                        placeholder={`${crm.name} API key`}
                        className="bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 placeholder:text-zinc-600 w-48"
                      />
                      <button onClick={() => connect(crm.id)} disabled={connecting === crm.id}
                        className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-xl text-sm font-medium transition-colors disabled:opacity-50">
                        {connecting === crm.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Link2 className="w-3.5 h-3.5" />}
                        Connect
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Webhook config */}
      <div className="glass rounded-2xl p-5">
        <h3 className="font-semibold mb-1">Webhook Integration</h3>
        <p className="text-sm text-zinc-500 mb-4">Send lead data to AcquireAI from any platform using webhooks.</p>
        <div className="flex gap-2">
          <input readOnly value="https://api.acquireai.io/api/crm/webhook"
            className="flex-1 bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-zinc-300 font-mono" />
          <button onClick={() => { navigator.clipboard.writeText("https://api.acquireai.io/api/crm/webhook"); toast.success("Webhook URL copied!"); }}
            className="bg-zinc-700 hover:bg-zinc-600 text-zinc-200 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors">
            Copy
          </button>
        </div>
        <p className="text-xs text-zinc-600 mt-2">POST JSON with: event, contact_email, first_name, last_name, company</p>
      </div>
    </div>
  );
}
