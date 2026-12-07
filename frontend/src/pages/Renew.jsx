import React, { useEffect, useState } from "react";
import { api } from "../api";
import { formatResult } from "../format";

export default function Renew() {
  const [leases, setLeases] = useState([]);
  const [logs, setLogs] = useState([]);
  const [fixture, setFixture] = useState(null);
  const [lid, setLid] = useState(1);
  const [kind, setKind] = useState("T1");
  const [msg, setMsg] = useState("");
  const load = async () => {
    setLeases(await api.leases());
    setLogs(await api.renewals());
    setFixture(await api.fixtures());
  };
  useEffect(() => { load().catch(console.error); }, []);
  const fixtureOn = fixture?.t2_fail_jia === "上夹";
  return (
    <div className="page">
      <h1>续租鼓</h1>
      <p className="lead">按 T1 / T2 / 提前 续租。脉钉板若关掉提前续，提前种类会被拒。t2-fail-jia 上夹后，只让端甲-1 的下一次 T2 续租明确失败并自动卸夹；T1 不碰。</p>
      <div className="panel">
        <div className="row">
          <span className={`seam-badge ${fixtureOn ? "bad" : "ok"}`}>
            t2-fail-jia：{fixture ? fixture.t2_fail_jia : "…"}
          </span>
          <button
            className={fixtureOn ? "" : "secondary"}
            onClick={async () => { setMsg(formatResult(await api.setT2FailJia(true))); await load(); }}
          >
            上夹（拨进 T2 窗）
          </button>
          <button
            className="secondary"
            onClick={async () => { setMsg(formatResult(await api.setT2FailJia(false))); await load(); }}
          >
            卸夹（离开前确认）
          </button>
        </div>
      </div>
      <div className="panel">
        <div className="row">
          <label>租约ID
            <select value={lid} onChange={(e) => setLid(+e.target.value)}>
              {leases.map((l) => <option key={l.id} value={l.id}>{l.id} · {l.ip} · {l.state}{l.t2_failed === "是" ? " · T2已败" : ""}</option>)}
            </select>
          </label>
          <label>种类
            <select value={kind} onChange={(e) => setKind(e.target.value)}>
              <option>T1</option><option>T2</option><option>提前</option>
            </select>
          </label>
          <button onClick={async () => { setMsg(formatResult(await api.renew({ 租约ID: lid, 种类: kind }))); await load(); }}>续租</button>
          <button className="secondary" onClick={load}>刷新</button>
        </div>
        {msg && <div className="msg">{msg}</div>}
      </div>
      <div className="panel">
        <table>
          <thead><tr><th>ID</th><th>租约</th><th>种类</th><th>结果</th><th>说明</th><th>时间</th></tr></thead>
          <tbody>
            {logs.map((r) => (
              <tr key={r.id} className={r.result === "失败" ? "row-danger" : ""}><td>{r.id}</td><td>{r.lease_id}</td><td>{r.kind}</td><td>{r.result}</td><td>{r.detail}</td><td>{r.at}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
