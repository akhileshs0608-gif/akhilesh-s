import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Server, Activity, Power, Database, Play, CheckCircle2, 
  ShieldCheck, Pause, RotateCcw, Zap, Split, 
  Check, Cpu, Volume2, VolumeX, Sliders, FileDown, 
  AlertTriangle, Radio, StepForward, Layers
} from 'lucide-react';

// --- CONSTANTS & CONFIG ---
const TICK_RATE = 50; // ms per engine tick
const HEARTBEAT_INTERVAL = 1500; // ms
const ELECTION_MIN = 4000; // ms
const ELECTION_MAX = 8000; // ms

const ROLES = {
  FOLLOWER: 'FOLLOWER',
  CANDIDATE: 'CANDIDATE',
  LEADER: 'LEADER',
  DEAD: 'DEAD'
};

const COLORS = {
  [ROLES.FOLLOWER]: { border: 'border-cyan-500', text: 'text-cyan-400', bg: 'bg-cyan-950/50', glow: 'shadow-[0_0_15px_rgba(6,182,212,0.5)]' },
  [ROLES.CANDIDATE]: { border: 'border-amber-500', text: 'text-amber-400', bg: 'bg-amber-950/50', glow: 'shadow-[0_0_20px_rgba(245,158,11,0.7)]' },
  [ROLES.LEADER]: { border: 'border-emerald-500', text: 'text-emerald-400', bg: 'bg-emerald-950/50', glow: 'shadow-[0_0_30px_rgba(16,185,129,0.8)]' },
  [ROLES.DEAD]: { border: 'border-rose-800', text: 'text-rose-600', bg: 'bg-slate-900/80', glow: 'shadow-none' }
};

const NODE_POSITIONS = [
  { x: 50, y: 18 },   // Top
  { x: 82, y: 42 },   // Right Top
  { x: 70, y: 80 },   // Right Bottom
  { x: 30, y: 80 },   // Left Bottom
  { x: 18, y: 42 }    // Left Top
];

const getRandomTimeout = () => ELECTION_MIN + Math.random() * (ELECTION_MAX - ELECTION_MIN);

// --- SYNTHETIC SOUND ENGINE (Pure Web Audio API - Zero External Dependencies) ---
class SoundFx {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, type = 'sine', duration = 0.1, gainVal = 0.05) {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch {
      // Audio autoplay policy fallback
    }
  }

  heartbeat() { this.playTone(320, 'sine', 0.08, 0.02); }
  electionWon() {
    this.playTone(440, 'triangle', 0.12, 0.06);
    setTimeout(() => this.playTone(660, 'triangle', 0.18, 0.06), 90);
    setTimeout(() => this.playTone(880, 'triangle', 0.25, 0.08), 180);
  }
  commit() {
    this.playTone(587.33, 'sine', 0.15, 0.05);
    setTimeout(() => this.playTone(880, 'sine', 0.25, 0.06), 70);
  }
  nodeDown() { this.playTone(130, 'sawtooth', 0.2, 0.06); }
  nodeUp() { this.playTone(520, 'sine', 0.15, 0.04); }
  packetDrop() { this.playTone(180, 'triangle', 0.06, 0.04); }
}

const sfx = new SoundFx();

const createInitialNodes = () => Array.from({ length: 5 }).map((_, i) => ({
  id: i + 1,
  role: ROLES.FOLLOWER,
  alive: true,
  term: 0,
  votedFor: null,
  votesReceived: 0,
  log: [], // { term, job: { id, task, delay } }
  commitIndex: -1,
  lastApplied: -1,
  snapshotIndex: -1, // Log compaction snapshot pointer
  timer: 0,
  timeout: getRandomTimeout(),
  nextIndex: {},
  matchIndex: {},
  partition: 'A'
}));

// --- RAFT ENGINE HOOK ---
function useRaftEngine() {
  const [speed, setSpeed] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [transitDelay, setTransitDelay] = useState(800); // ms
  const [packetLossRate, setPacketLossRate] = useState(0); // 0% - 50%
  const [networkPartitionEnabled, setNetworkPartitionEnabled] = useState(false);
  const [selectedRpc, setSelectedRpc] = useState(null);

  const engine = useRef({
    nodes: createInitialNodes(),
    messages: [],
    stateMachine: [],
    globalLogs: [],
    activeJobs: [],
    stats: {
      totalRpcs: 0,
      packetsDropped: 0,
      totalElections: 0
    }
  });

  const [uiState, setUiState] = useState(() => ({
    nodes: engine.current.nodes,
    messages: [],
    globalLogs: [],
    stateMachine: [],
    activeJobs: [],
    stats: engine.current.stats
  }));

  useEffect(() => {
    sfx.enabled = soundEnabled;
  }, [soundEnabled]);

  const logGlobal = (msg) => {
    engine.current.globalLogs.unshift({
      id: `${Date.now()}-${Math.random()}`,
      time: new Date().toLocaleTimeString(),
      msg
    });
    if (engine.current.globalLogs.length > 80) engine.current.globalLogs.pop();
  };

  const areNodesConnected = (nodeAId, nodeBId) => {
    if (!networkPartitionEnabled) return true;
    const nodeA = engine.current.nodes.find(n => n.id === nodeAId);
    const nodeB = engine.current.nodes.find(n => n.id === nodeBId);
    if (!nodeA || !nodeB) return true;
    return nodeA.partition === nodeB.partition;
  };

  const startElection = (node, state) => {
    node.role = ROLES.CANDIDATE;
    node.term++;
    node.votedFor = node.id;
    node.votesReceived = 1;
    node.timer = 0;
    node.timeout = getRandomTimeout();
    state.stats.totalElections++;
    logGlobal(`Node ${node.id} timed out. Starting election for Term ${node.term} (Grp ${node.partition})`);

    const lastLogIndex = node.log.length - 1;
    const lastLogTerm = lastLogIndex >= 0 ? node.log[lastLogIndex].term : 0;

    state.nodes.forEach(target => {
      if (target.id !== node.id && target.alive) {
        if (areNodesConnected(node.id, target.id)) {
          state.stats.totalRpcs++;
          state.messages.push({
            id: Math.random().toString(36),
            from: node.id,
            to: target.id,
            progress: 0,
            type: 'REQUEST_VOTE',
            payload: { term: node.term, candidateId: node.id, lastLogIndex, lastLogTerm }
          });
        }
      }
    });
  };

  const sendHeartbeats = (node, state) => {
    sfx.heartbeat();
    state.nodes.forEach(target => {
      if (target.id !== node.id) {
        if (!areNodesConnected(node.id, target.id)) return;

        const nextIdx = node.nextIndex[target.id] ?? node.log.length;
        const prevLogIndex = nextIdx - 1;
        const prevLogTerm = prevLogIndex >= 0 && node.log[prevLogIndex] ? node.log[prevLogIndex].term : 0;
        const entries = node.log.slice(prevLogIndex + 1);

        state.stats.totalRpcs++;
        state.messages.push({
          id: Math.random().toString(36),
          from: node.id,
          to: target.id,
          progress: 0,
          type: 'APPEND_ENTRIES',
          payload: {
            term: node.term,
            leaderId: node.id,
            prevLogIndex,
            prevLogTerm,
            entries,
            leaderCommit: node.commitIndex
          }
        });
      }
    });
  };

  const handleMessageDelivery = (msg, state) => {
    const target = state.nodes.find(n => n.id === msg.to);
    if (!target || !target.alive) return;

    // Check packet loss simulation
    if (packetLossRate > 0 && Math.random() < (packetLossRate / 100)) {
      state.stats.packetsDropped++;
      sfx.packetDrop();
      logGlobal(`CHAOS PACKET LOSS: ${msg.type} from N${msg.from} dropped!`);
      return;
    }

    // Check network partition
    if (!areNodesConnected(msg.from, msg.to)) {
      state.stats.packetsDropped++;
      sfx.packetDrop();
      logGlobal(`PARTITION BLOCKED: N${msg.from} -> N${msg.to} blocked.`);
      return;
    }

    if (msg.payload.term > target.term) {
      target.term = msg.payload.term;
      target.role = ROLES.FOLLOWER;
      target.votedFor = null;
      target.timer = 0;
      target.timeout = getRandomTimeout();
    }

    switch (msg.type) {
      case 'REQUEST_VOTE': {
        const { term, candidateId, lastLogIndex, lastLogTerm } = msg.payload;
        let voteGranted = false;

        const myLastLogIndex = target.log.length - 1;
        const myLastLogTerm = myLastLogIndex >= 0 ? target.log[myLastLogIndex].term : 0;
        const logUpToDate = (lastLogTerm > myLastLogTerm) || (lastLogTerm === myLastLogTerm && lastLogIndex >= myLastLogIndex);

        if (term === target.term && (target.votedFor === null || target.votedFor === candidateId) && logUpToDate) {
          voteGranted = true;
          target.votedFor = candidateId;
          target.timer = 0;
          target.timeout = getRandomTimeout();
        }

        if (areNodesConnected(target.id, msg.from)) {
          state.stats.totalRpcs++;
          state.messages.push({
            id: Math.random().toString(36),
            from: target.id,
            to: msg.from,
            progress: 0,
            type: 'VOTE_REPLY',
            payload: { term: target.term, voteGranted }
          });
        }
        break;
      }
      case 'VOTE_REPLY': {
        if (target.role === ROLES.CANDIDATE && msg.payload.term === target.term && msg.payload.voteGranted) {
          target.votesReceived++;
          if (target.votesReceived > state.nodes.length / 2) {
            target.role = ROLES.LEADER;
            sfx.electionWon();
            logGlobal(`👑 Node ${target.id} ELECTED LEADER for Term ${target.term} with majority (${target.votesReceived}/5)!`);
            state.nodes.forEach(n => {
              target.nextIndex[n.id] = target.log.length;
              target.matchIndex[n.id] = -1;
            });
            sendHeartbeats(target, state);
          }
        }
        break;
      }
      case 'APPEND_ENTRIES': {
        const { term, prevLogIndex, prevLogTerm, entries, leaderCommit } = msg.payload;
        let success = false;

        if (term >= target.term) {
          target.timer = 0;
          target.timeout = getRandomTimeout();
          target.role = ROLES.FOLLOWER;

          if (prevLogIndex < 0 || (target.log[prevLogIndex] && target.log[prevLogIndex].term === prevLogTerm)) {
            success = true;
            if (entries && entries.length > 0) {
              let insertIdx = prevLogIndex + 1;
              entries.forEach(entry => {
                target.log[insertIdx] = entry;
                insertIdx++;
              });
              target.log.length = prevLogIndex + 1 + entries.length;
            }

            if (leaderCommit > target.commitIndex) {
              target.commitIndex = Math.min(leaderCommit, target.log.length - 1);
            }
          }
        }

        if (areNodesConnected(target.id, msg.from)) {
          state.stats.totalRpcs++;
          state.messages.push({
            id: Math.random().toString(36),
            from: target.id,
            to: msg.from,
            progress: 0,
            type: 'APPEND_REPLY',
            payload: { term: target.term, success, matchIndex: target.log.length - 1 }
          });
        }
        break;
      }
      case 'APPEND_REPLY': {
        if (target.role === ROLES.LEADER && msg.payload.term === target.term) {
          if (msg.payload.success) {
            target.nextIndex[msg.from] = msg.payload.matchIndex + 1;
            target.matchIndex[msg.from] = msg.payload.matchIndex;

            for (let n = target.log.length - 1; n > target.commitIndex; n--) {
              if (target.log[n].term === target.term) {
                let matchCount = 1;
                state.nodes.forEach(node => {
                  if (node.id !== target.id && (target.matchIndex[node.id] ?? -1) >= n) {
                    matchCount++;
                  }
                });
                if (matchCount > state.nodes.length / 2) {
                  target.commitIndex = n;
                  sfx.commit();
                  logGlobal(`LEADER ${target.id}: Log Index ${n} COMMITTED by majority quorum (${matchCount}/5)`);
                  break;
                }
              }
            }
          } else {
            const currentNext = target.nextIndex[msg.from] ?? target.log.length;
            target.nextIndex[msg.from] = Math.max(0, currentNext - 1);
          }
        }
        break;
      }
      default:
        break;
    }
  };

  const updateEngine = (effectiveDt) => {
    const state = engine.current;

    // 1. Process Messages in transit
    const delivered = [];
    const remaining = [];

    state.messages.forEach(msg => {
      msg.progress += effectiveDt / transitDelay;
      if (msg.progress >= 1.0) {
        delivered.push(msg);
      } else {
        remaining.push(msg);
      }
    });

    state.messages = remaining;
    delivered.forEach(msg => handleMessageDelivery(msg, state));

    // 2. Node Updates
    state.nodes.forEach(node => {
      if (!node.alive) return;

      node.timer += effectiveDt;

      if (node.role === ROLES.LEADER) {
        if (node.timer >= HEARTBEAT_INTERVAL) {
          node.timer = 0;
          sendHeartbeats(node, state);
        }
      } else {
        if (node.timer >= node.timeout) {
          startElection(node, state);
        }
      }

      // Apply committed entries to state machine
      while (node.commitIndex > node.lastApplied) {
        node.lastApplied++;
        const entry = node.log[node.lastApplied];
        if (entry) {
          if (!state.stateMachine.some(j => j.id === entry.job.id)) {
            state.stateMachine.unshift({ ...entry.job, executedAt: new Date().toLocaleTimeString() });
            
            const aliveNodes = state.nodes.filter(n => n.alive);
            const chosenNode = aliveNodes.length > 0 
              ? aliveNodes[Math.floor(Math.random() * aliveNodes.length)].id 
              : node.id;

            state.activeJobs.unshift({
              id: entry.job.id,
              task: entry.job.task,
              delay: entry.job.delay,
              remaining: entry.job.delay,
              status: entry.job.delay > 0 ? 'COUNTDOWN' : 'RUNNING',
              workerNodeId: chosenNode,
              runProgress: 0
            });
            logGlobal(`SCHEDULER: Job '${entry.job.task}' assigned to Worker Node ${chosenNode}`);
          }
        }
      }
    });

    // 3. Update Active Jobs Lifecycle
    state.activeJobs.forEach(job => {
      if (job.status === 'COUNTDOWN') {
        job.remaining -= effectiveDt / 1000;
        if (job.remaining <= 0) {
          job.remaining = 0;
          job.status = 'RUNNING';
          job.runProgress = 0;
        }
      } else if (job.status === 'RUNNING') {
        job.runProgress += (effectiveDt / 2000) * 100;
        if (job.runProgress >= 100) {
          job.runProgress = 100;
          job.status = 'COMPLETED';
          sfx.commit();
          logGlobal(`EXECUTION: Job '${job.task}' executed by Node ${job.workerNodeId}!`);
        }
      }

      const worker = state.nodes.find(n => n.id === job.workerNodeId);
      if (worker && !worker.alive && job.status !== 'COMPLETED' && job.status !== 'FAILED') {
        job.status = 'FAILED';
        sfx.nodeDown();
        logGlobal(`FAILOVER: Worker Node ${job.workerNodeId} died! Job '${job.task}' failed.`);
      }
    });

    // 4. Sync to UI
    setUiState({
      nodes: JSON.parse(JSON.stringify(state.nodes)),
      messages: [...state.messages],
      globalLogs: [...state.globalLogs],
      stateMachine: [...state.stateMachine],
      activeJobs: JSON.parse(JSON.stringify(state.activeJobs)),
      stats: { ...state.stats }
    });
  };

  useEffect(() => {
    let lastTime = performance.now();
    let animFrame;

    const tick = (currentTime) => {
      const deltaTime = currentTime - lastTime;
      if (deltaTime >= TICK_RATE) {
        lastTime = currentTime;
        if (!isPaused) {
          updateEngine(deltaTime * speed);
        }
      }
      animFrame = requestAnimationFrame(tick);
    };

    animFrame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animFrame);
  }, [speed, isPaused, transitDelay, packetLossRate, networkPartitionEnabled]);

  const stepSingleTick = () => {
    updateEngine(TICK_RATE);
  };

  const toggleNodePower = (id) => {
    const node = engine.current.nodes.find(n => n.id === id);
    if (node) {
      node.alive = !node.alive;
      if (!node.alive) {
        node.role = ROLES.DEAD;
        sfx.nodeDown();
        logGlobal(`CRITICAL: Node ${id} powered down.`);
      } else {
        node.role = ROLES.FOLLOWER;
        node.timer = 0;
        node.timeout = getRandomTimeout();
        node.votedFor = null;
        sfx.nodeUp();
        logGlobal(`SYSTEM: Node ${id} rebooted.`);
      }
    }
  };

  const setNodePartition = (id, partitionGroup) => {
    const node = engine.current.nodes.find(n => n.id === id);
    if (node) {
      node.partition = partitionGroup;
      logGlobal(`TOPOLOGY: Node ${id} assigned to Partition ${partitionGroup}`);
    }
  };

  const submitJob = (taskName, delaySec) => {
    const leader = engine.current.nodes.find(n => n.role === ROLES.LEADER && n.alive);
    if (!leader) {
      logGlobal("ERROR: Job rejected. No active leader in cluster.");
      return false;
    }
    const job = {
      id: Math.random().toString(36).substring(2, 8).toUpperCase(),
      task: taskName,
      delay: delaySec
    };
    leader.log.push({ term: leader.term, job });
    logGlobal(`CLIENT: Job '${taskName}' submitted to Leader ${leader.id}`);
    sendHeartbeats(leader, engine.current);
    return true;
  };

  // Compaction: Raft §7 Log Snapshots
  const compactLogs = () => {
    let compactedCount = 0;
    engine.current.nodes.forEach(node => {
      if (node.commitIndex >= 3) {
        node.snapshotIndex = node.commitIndex;
        compactedCount++;
      }
    });
    logGlobal(`SNAPSHOT: Log Compaction applied across ${compactedCount} nodes (up to commit index)`);
  };

  const exportIncidentReport = () => {
    const report = {
      timestamp: new Date().toISOString(),
      clusterState: {
        activeNodes: engine.current.nodes.filter(n => n.alive).length,
        totalNodes: 5,
        leaderId: engine.current.nodes.find(n => n.role === ROLES.LEADER && n.alive)?.id || null,
        activeTerm: Math.max(0, ...engine.current.nodes.map(n => n.term)),
        networkPartition: networkPartitionEnabled
      },
      stats: engine.current.stats,
      nodes: engine.current.nodes.map(n => ({
        id: n.id,
        role: n.role,
        alive: n.alive,
        term: n.term,
        logLength: n.log.length,
        commitIndex: n.commitIndex,
        partition: n.partition
      })),
      recentLogs: engine.current.globalLogs.slice(0, 30)
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `raft-cluster-audit-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    logGlobal("SYSTEM: Cluster audit report downloaded.");
  };

  // CHAOS PRESETS
  const chaosAssassinateLeader = () => {
    const leader = engine.current.nodes.find(n => n.role === ROLES.LEADER && n.alive);
    if (leader) {
      toggleNodePower(leader.id);
      logGlobal(`CHAOS: Assassinated Leader Node ${leader.id}!`);
    }
  };

  const chaosSplitBrain = () => {
    setNetworkPartitionEnabled(true);
    engine.current.nodes.forEach(n => {
      n.partition = (n.id <= 2) ? 'A' : 'B';
    });
    logGlobal("CHAOS: Split-Brain applied! Group A: [N1, N2] vs Group B: [N3, N4, N5]");
  };

  const chaosHealNetwork = () => {
    setNetworkPartitionEnabled(false);
    engine.current.nodes.forEach(n => {
      n.partition = 'A';
    });
    logGlobal("NETWORK HEALED: All partitions dissolved, full mesh restored!");
  };

  const chaosReviveAll = () => {
    engine.current.nodes.forEach(n => {
      if (!n.alive) {
        n.alive = true;
        n.role = ROLES.FOLLOWER;
        n.timer = 0;
        n.timeout = getRandomTimeout();
        n.votedFor = null;
      }
    });
    sfx.nodeUp();
    logGlobal("RECOVERY: All nodes brought back online.");
  };

  const chaosBurstTraffic = () => {
    const tasks = ['Cache_Purge', 'DB_Index_Rebuild', 'Report_Gen', 'Email_Batch'];
    tasks.forEach((t, i) => {
      setTimeout(() => submitJob(t, (i + 1) * 2), i * 300);
    });
    logGlobal("CHAOS: Burst traffic of 4 tasks injected!");
  };

  return {
    uiState,
    speed,
    setSpeed,
    isPaused,
    setIsPaused,
    soundEnabled,
    setSoundEnabled,
    transitDelay,
    setTransitDelay,
    packetLossRate,
    setPacketLossRate,
    networkPartitionEnabled,
    setNetworkPartitionEnabled,
    selectedRpc,
    setSelectedRpc,
    toggleNodePower,
    setNodePartition,
    submitJob,
    stepSingleTick,
    compactLogs,
    exportIncidentReport,
    chaosAssassinateLeader,
    chaosSplitBrain,
    chaosHealNetwork,
    chaosReviveAll,
    chaosBurstTraffic
  };
}

// --- SUBCOMPONENTS ---

function ServerNode({ node, pos, onTogglePower, partitionEnabled, onTogglePartition }) {
  const config = COLORS[node.role] || COLORS[ROLES.FOLLOWER];
  const progress = node.alive && node.role !== ROLES.LEADER ? Math.min(100, (node.timer / node.timeout) * 100) : 0;

  return (
    <div
      className="absolute w-36 h-44 transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 z-10"
      style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
    >
      <div 
        className={`w-full h-full relative group ${config.glow} rounded-xl bg-slate-900 border-2 ${config.border} flex flex-col items-center justify-between p-3 overflow-hidden backdrop-blur-md shadow-2xl`}
        onClick={() => onTogglePower(node.id)}
      >
        {node.role !== ROLES.LEADER && node.alive && (
          <div
            className="absolute bottom-0 left-0 w-full bg-slate-700/40 z-0 transition-all duration-75"
            style={{ height: `${progress}%` }}
          />
        )}

        <div className="relative z-10 w-full flex justify-between items-center mb-1">
          <span className="text-xs font-bold text-slate-300">NODE {node.id}</span>
          <div className="flex items-center gap-1">
            {partitionEnabled && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${node.partition === 'A' ? 'bg-indigo-900/80 text-indigo-300 border border-indigo-700' : 'bg-fuchsia-900/80 text-fuchsia-300 border border-fuchsia-700'}`}>
                GRP {node.partition}
              </span>
            )}
            <Power size={14} className={node.alive ? "text-emerald-500" : "text-rose-600"} />
          </div>
        </div>

        <Server size={34} className={`relative z-10 ${config.text} ${node.role === ROLES.LEADER ? 'animate-pulse' : ''}`} />

        <div className="relative z-10 text-center w-full mt-1">
          <div className={`text-[11px] font-black uppercase tracking-widest ${config.text}`}>
            {node.role}
          </div>
          <div className="text-[10px] text-slate-400 mt-1 flex justify-between w-full font-mono">
            <span>Term: {node.term}</span>
            <span>Logs: {node.log.length}</span>
          </div>
        </div>

        {partitionEnabled && (
          <div 
            className="relative z-20 mt-1 flex gap-1 w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => onTogglePartition(node.id, 'A')}
              className={`flex-1 text-[9px] py-0.5 rounded font-bold transition-colors ${node.partition === 'A' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
            >
              Grp A
            </button>
            <button
              onClick={() => onTogglePartition(node.id, 'B')}
              className={`flex-1 text-[9px] py-0.5 rounded font-bold transition-colors ${node.partition === 'B' ? 'bg-fuchsia-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
            >
              Grp B
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function MessageParticle({ msg, onClick }) {
  const startPos = NODE_POSITIONS[msg.from - 1];
  const endPos = NODE_POSITIONS[msg.to - 1];

  if (!startPos || !endPos) return null;

  const currentX = startPos.x + (endPos.x - startPos.x) * msg.progress;
  const currentY = startPos.y + (endPos.y - startPos.y) * msg.progress;

  let colorClass = "bg-slate-400 shadow-[0_0_10px_rgba(148,163,184,0.8)]";
  if (msg.type === 'APPEND_ENTRIES') colorClass = "bg-emerald-400 shadow-[0_0_14px_rgba(52,211,153,0.95)]";
  else if (msg.type === 'REQUEST_VOTE') colorClass = "bg-amber-400 shadow-[0_0_14px_rgba(251,191,36,0.95)]";
  else if (msg.type === 'VOTE_REPLY') colorClass = "bg-amber-300 shadow-[0_0_9px_rgba(252,211,77,0.8)]";
  else if (msg.type === 'APPEND_REPLY') colorClass = "bg-cyan-400 shadow-[0_0_9px_rgba(34,211,238,0.8)]";

  return (
    <div
      onClick={() => onClick(msg)}
      className={`absolute w-3.5 h-3.5 rounded-full z-20 cursor-pointer transform -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-150 ${colorClass}`}
      style={{ left: `${currentX}%`, top: `${currentY}%` }}
      title={`Click to inspect ${msg.type} RPC`}
    />
  );
}

// --- MAIN UI COMPONENT ---
export default function App() {
  const {
    uiState,
    speed,
    setSpeed,
    isPaused,
    setIsPaused,
    soundEnabled,
    setSoundEnabled,
    transitDelay,
    setTransitDelay,
    packetLossRate,
    setPacketLossRate,
    networkPartitionEnabled,
    setNetworkPartitionEnabled,
    selectedRpc,
    setSelectedRpc,
    toggleNodePower,
    setNodePartition,
    submitJob,
    stepSingleTick,
    compactLogs,
    exportIncidentReport,
    chaosAssassinateLeader,
    chaosSplitBrain,
    chaosHealNetwork,
    chaosReviveAll,
    chaosBurstTraffic
  } = useRaftEngine();

  const [taskName, setTaskName] = useState("Backup_Database");
  const [delay, setDelay] = useState(4);
  const [notification, setNotification] = useState("");
  const [activeTab, setActiveTab] = useState("jobs"); // 'jobs' | 'logMatrix'

  const handleJobSubmit = (e) => {
    e.preventDefault();
    const success = submitJob(taskName, Number(delay) || 0);
    if (success) {
      setNotification(`Job '${taskName}' queued to cluster.`);
    } else {
      setNotification(`Failed: No active leader available!`);
    }
    setTimeout(() => setNotification(""), 3000);
  };

  const meshLines = useMemo(() => {
    const lines = [];
    for (let i = 0; i < NODE_POSITIONS.length; i++) {
      for (let j = i + 1; j < NODE_POSITIONS.length; j++) {
        const nodeA = uiState.nodes[i];
        const nodeB = uiState.nodes[j];
        const isBlocked = networkPartitionEnabled && nodeA && nodeB && nodeA.partition !== nodeB.partition;

        lines.push({
          key: `${i}-${j}`,
          start: NODE_POSITIONS[i],
          end: NODE_POSITIONS[j],
          isBlocked
        });
      }
    }
    return lines;
  }, [uiState.nodes, networkPartitionEnabled]);

  const aliveCount = uiState.nodes.filter(n => n.alive).length;
  const quorumStatus = aliveCount >= 3 ? (aliveCount === 5 ? 'HEALTHY' : 'DEGRADED') : 'QUORUM_LOST';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans overflow-hidden flex flex-col relative selection:bg-cyan-900">
      {/* Background Decor */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black z-0 pointer-events-none" />
      <div className="absolute inset-0 opacity-10 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px] z-0 pointer-events-none" />

      {/* Header with Sim Controls */}
      <header className="relative z-20 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md px-4 py-2.5 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Activity className="text-cyan-500 animate-pulse" />
          <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-2">
            CampusSphere: Distributed Job Scheduler
            <span className="text-[10px] text-cyan-400 bg-cyan-950 border border-cyan-800/80 px-2 py-0.5 rounded-full font-mono">
              RAFT 2.5 PRO
            </span>
          </h1>
        </div>

        {/* Global Simulation Engine Controls */}
        <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 px-3 py-1 rounded-xl shadow-inner">
          <button
            onClick={() => setIsPaused(!isPaused)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold transition-colors ${isPaused ? 'bg-amber-600 hover:bg-amber-500 text-white animate-pulse' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'}`}
          >
            {isPaused ? <Play size={12} /> : <Pause size={12} />}
            {isPaused ? 'RESUME' : 'PAUSE'}
          </button>

          {isPaused && (
            <button
              onClick={stepSingleTick}
              className="flex items-center gap-1 px-2 py-1 bg-cyan-700 hover:bg-cyan-600 text-white rounded text-xs font-bold transition-colors"
              title="Step forward 1 tick (50ms)"
            >
              <StepForward size={12} /> +1 Tick
            </button>
          )}

          <div className="h-4 w-px bg-slate-700" />

          <div className="flex items-center gap-1 text-xs">
            <span className="text-[10px] text-slate-400 mr-1 font-mono">SPEED:</span>
            {[0.5, 1, 2].map(s => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={`px-1.5 py-0.5 rounded text-[11px] font-mono transition-colors ${speed === s ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
              >
                {s}x
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-slate-700" />

          {/* Sound FX Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-1 rounded text-xs transition-colors ${soundEnabled ? 'text-cyan-400 bg-cyan-950/60' : 'text-slate-500 hover:text-slate-300'}`}
            title={soundEnabled ? "Mute Synthesizer SFX" : "Enable Web Audio SFX"}
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          {/* Export Report */}
          <button
            onClick={exportIncidentReport}
            className="p-1 rounded text-xs text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Download Cluster Audit JSON Report"
          >
            <FileDown size={15} />
          </button>
        </div>

        {/* Quorum Pill Indicator */}
        <div className="flex items-center gap-3 text-xs">
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-bold border ${
            quorumStatus === 'HEALTHY' ? 'bg-emerald-950/70 border-emerald-700 text-emerald-300' :
            quorumStatus === 'DEGRADED' ? 'bg-amber-950/70 border-amber-700 text-amber-300' :
            'bg-rose-950/70 border-rose-700 text-rose-300 animate-pulse'
          }`}>
            <Radio size={12} />
            <span>Quorum: {aliveCount}/5 ({quorumStatus})</span>
          </div>
        </div>
      </header>

      {/* Main Content Grid */}
      <div className="flex-1 grid grid-cols-12 gap-0 relative z-10 h-full max-h-[calc(100vh-53px)]">
        {/* Left Panel: Job Dispatcher, Network Chaos & System Logs */}
        <div className="col-span-3 border-r border-slate-800 bg-slate-900/40 p-3.5 flex flex-col h-full overflow-y-auto space-y-3.5">
          
          {/* Dispatcher Box */}
          <div className="bg-slate-800/40 border border-slate-700/60 p-3 rounded-xl backdrop-blur-sm shadow-lg">
            <h2 className="text-xs font-bold text-slate-300 mb-2 flex items-center gap-1.5 uppercase tracking-wider">
              <Play size={13} className="text-emerald-400" /> Dispatch New Job
            </h2>
            <form onSubmit={handleJobSubmit} className="space-y-2">
              <div>
                <label className="text-[11px] text-slate-400 block mb-0.5">Job Name</label>
                <input
                  type="text"
                  value={taskName}
                  onChange={e => setTaskName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded text-xs px-2.5 py-1.5 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 block mb-0.5">Execution Delay (Seconds)</label>
                <input
                  type="number"
                  min="0"
                  max="30"
                  value={delay}
                  onChange={e => setDelay(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded text-xs px-2.5 py-1.5 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-1.5 px-3 rounded text-xs transition-colors shadow-[0_0_15px_rgba(8,145,178,0.4)]"
              >
                Inject Task to Cluster
              </button>
            </form>
            {notification && <div className="mt-1.5 text-xs text-emerald-400 animate-pulse text-center">{notification}</div>}
          </div>

          {/* Network Latency & Flakiness Controls */}
          <div className="bg-slate-800/30 border border-slate-700/60 p-3 rounded-xl shadow-inner space-y-2.5">
            <div className="flex justify-between items-center text-xs font-bold text-cyan-400 uppercase tracking-wider">
              <span className="flex items-center gap-1.5"><Sliders size={13} /> Network Conditions</span>
              <span className="text-[10px] text-slate-500 font-mono">{transitDelay}ms</span>
            </div>
            
            <div>
              <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                <span>Packet Transit Delay</span>
                <span className="font-mono text-cyan-300">{transitDelay}ms</span>
              </div>
              <input
                type="range"
                min="200"
                max="2500"
                step="100"
                value={transitDelay}
                onChange={e => setTransitDelay(Number(e.target.value))}
                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                <span>Packet Drop Probability</span>
                <span className={`font-mono ${packetLossRate > 0 ? 'text-rose-400 font-bold' : 'text-slate-400'}`}>{packetLossRate}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="40"
                step="5"
                value={packetLossRate}
                onChange={e => setPacketLossRate(Number(e.target.value))}
                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-rose-500"
              />
            </div>
          </div>

          {/* Chaos Presets Box */}
          <div className="bg-slate-800/30 border border-slate-700/60 p-3 rounded-xl shadow-inner">
            <h2 className="text-xs font-bold text-amber-400 mb-2 flex items-center gap-1.5 uppercase tracking-wider">
              <Zap size={13} className="text-amber-400" /> Chaos Engineering
            </h2>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              <button
                onClick={chaosAssassinateLeader}
                className="bg-rose-950/50 hover:bg-rose-900/60 border border-rose-800/60 text-rose-300 py-1.5 px-2 rounded font-medium text-[11px] transition-colors"
                title="Kill current cluster leader to force an emergency election"
              >
                💥 Kill Leader
              </button>
              <button
                onClick={chaosSplitBrain}
                className="bg-purple-950/50 hover:bg-purple-900/60 border border-purple-800/60 text-purple-300 py-1.5 px-2 rounded font-medium text-[11px] transition-colors"
                title="Isolate [N1, N2] from [N3, N4, N5] (Split-Brain test)"
              >
                <Split size={12} className="inline mr-1" /> Split (2 vs 3)
              </button>
              <button
                onClick={chaosHealNetwork}
                className="bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-800/60 text-emerald-300 py-1.5 px-2 rounded font-medium text-[11px] transition-colors"
                title="Re-connect all partitions"
              >
                <Check size={12} className="inline mr-1" /> Heal Mesh
              </button>
              <button
                onClick={chaosBurstTraffic}
                className="bg-cyan-950/50 hover:bg-cyan-900/60 border border-cyan-800/60 text-cyan-300 py-1.5 px-2 rounded font-medium text-[11px] transition-colors"
                title="Inject 4 tasks in rapid succession"
              >
                🚀 Burst Tasks
              </button>
            </div>
            
            <div className="flex gap-1.5 mt-2">
              <button
                onClick={compactLogs}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-1 rounded text-[10px] font-medium transition-colors border border-slate-700 flex items-center justify-center gap-1"
                title="Take a checkpoint snapshot and compact logs (Raft §7)"
              >
                <Layers size={11} /> Compact Log
              </button>
              <button
                onClick={chaosReviveAll}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-1 rounded text-[10px] font-medium transition-colors border border-slate-700 flex items-center justify-center gap-1"
              >
                <RotateCcw size={11} /> Reboot All
              </button>
            </div>
          </div>

          {/* System Event Log */}
          <div className="flex-1 bg-slate-800/30 border border-slate-700/50 rounded-xl overflow-hidden flex flex-col min-h-[140px] shadow-inner">
            <div className="p-2 border-b border-slate-700/50 bg-slate-800/80 flex justify-between items-center">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">System Event Log</span>
              <span className="text-[10px] text-slate-500 font-mono">{uiState.globalLogs.length} events</span>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1 font-mono text-[10px]">
              {uiState.globalLogs.map((log) => (
                <div key={log.id} className="text-slate-400 border-b border-slate-800/50 pb-0.5">
                  <span className="text-slate-600 mr-1.5">[{log.time}]</span>
                  <span className={
                    log.msg.includes('ELECTED LEADER') ? 'text-emerald-400 font-bold' :
                    log.msg.includes('COMMITTED') ? 'text-cyan-300' :
                    log.msg.includes('CHAOS') || log.msg.includes('DROPPED') || log.msg.includes('CRITICAL') ? 'text-rose-400' :
                    log.msg.includes('SCHEDULER') || log.msg.includes('EXECUTION') ? 'text-amber-300' :
                    'text-slate-300'
                  }>
                    {log.msg}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Center Panel: Cluster Visualization with RPC Particles & Inspection */}
        <div className="col-span-6 relative flex items-center justify-center bg-slate-950 overflow-hidden shadow-2xl">
          {/* Connection Lines (SVG) */}
          <svg className="absolute inset-0 w-full h-full z-0 pointer-events-none">
            {meshLines.map(line => (
              <line
                key={line.key}
                x1={`${line.start.x}%`}
                y1={`${line.start.y}%`}
                x2={`${line.end.x}%`}
                y2={`${line.end.y}%`}
                stroke={line.isBlocked ? "#f43f5e" : "#0284c7"}
                strokeWidth={line.isBlocked ? "1.5" : "1"}
                strokeDasharray={line.isBlocked ? "3 3" : "4 4"}
                opacity={line.isBlocked ? "0.4" : "0.22"}
              />
            ))}
          </svg>

          {/* Simulated RPC Messages */}
          {uiState.messages.map(msg => (
            <MessageParticle 
              key={msg.id} 
              msg={msg} 
              onClick={(m) => setSelectedRpc(m)} 
            />
          ))}

          {/* Server Nodes */}
          {uiState.nodes.map((node, i) => (
            <ServerNode
              key={node.id}
              node={node}
              pos={NODE_POSITIONS[i]}
              onTogglePower={toggleNodePower}
              partitionEnabled={networkPartitionEnabled}
              onTogglePartition={setNodePartition}
            />
          ))}

          {/* Network Partition Active Notice */}
          {networkPartitionEnabled && (
            <div className="absolute top-4 bg-purple-950/80 backdrop-blur border border-purple-700/80 px-3 py-1 rounded-full text-xs text-purple-200 flex items-center gap-2 shadow-lg animate-pulse z-30">
              <Split size={14} className="text-purple-400" />
              <span>Split-Brain Active: Cross-group packets blocked!</span>
            </div>
          )}

          {/* RPC Inspection Drawer / Modal */}
          {selectedRpc && (
            <div className="absolute top-14 right-4 bg-slate-900/95 backdrop-blur-md border border-cyan-500/50 rounded-xl p-3 text-xs w-72 shadow-2xl z-40 space-y-2">
              <div className="flex justify-between items-center border-b border-slate-800 pb-1.5">
                <span className="font-bold text-cyan-400 font-mono">{selectedRpc.type}</span>
                <button 
                  onClick={() => setSelectedRpc(null)}
                  className="text-slate-500 hover:text-white px-1 font-bold"
                >
                  ✕
                </button>
              </div>
              <div className="font-mono text-[11px] space-y-1 text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-500">Route:</span>
                  <span>Node {selectedRpc.from} ➔ Node {selectedRpc.to}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Progress:</span>
                  <span>{(selectedRpc.progress * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Term:</span>
                  <span className="text-amber-400">{selectedRpc.payload.term}</span>
                </div>
                {selectedRpc.payload.prevLogIndex !== undefined && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">PrevLogIndex:</span>
                    <span>{selectedRpc.payload.prevLogIndex}</span>
                  </div>
                )}
                {selectedRpc.payload.entries && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Payload Entries:</span>
                    <span className="text-emerald-400">{selectedRpc.payload.entries.length} items</span>
                  </div>
                )}
                {selectedRpc.payload.voteGranted !== undefined && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Vote Granted:</span>
                    <span className={selectedRpc.payload.voteGranted ? 'text-emerald-400' : 'text-rose-400'}>
                      {String(selectedRpc.payload.voteGranted)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Help Overlay */}
          <div className="absolute bottom-3 bg-slate-900/80 backdrop-blur border border-slate-700 px-4 py-1.5 rounded-full text-xs text-slate-400 text-center pointer-events-none z-30 flex items-center gap-3">
            <span>🖱️ Click node to toggle <strong>Crash / Recovery</strong></span>
            <span>🎯 Click any flying packet to inspect JSON RPC</span>
          </div>
        </div>

        {/* Right Panel: Replicated State Machine & Live Worker Engine */}
        <div className="col-span-3 border-l border-slate-800 bg-slate-900/40 p-3.5 flex flex-col h-full overflow-hidden space-y-3.5">
          
          {/* Cluster Metrics */}
          <div className="bg-slate-800/30 border border-slate-700/50 p-3 rounded-xl shadow-inner">
            <h2 className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider border-b border-slate-700/50 pb-1 flex justify-between items-center">
              <span>Cluster Observability</span>
              <span className="text-[10px] text-cyan-400 font-mono">LIVE TELEMETRY</span>
            </h2>
            <div className="grid grid-cols-3 gap-1.5 text-xs text-center">
              <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                <span className="block text-slate-500 text-[10px]">Active Term</span>
                <span className="text-sm text-white font-mono font-bold">
                  {Math.max(0, ...uiState.nodes.map(n => n.term))}
                </span>
              </div>
              <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                <span className="block text-slate-500 text-[10px]">Leader</span>
                <span className="text-sm text-emerald-400 font-mono font-bold">
                  {uiState.nodes.find(n => n.role === ROLES.LEADER && n.alive) ? `N${uiState.nodes.find(n => n.role === ROLES.LEADER && n.alive).id}` : 'None'}
                </span>
              </div>
              <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                <span className="block text-slate-500 text-[10px]">Total RPCs</span>
                <span className="text-sm text-cyan-300 font-mono font-bold">
                  {uiState.stats.totalRpcs}
                </span>
              </div>
            </div>
          </div>

          {/* Tabs for State Machine vs Log Matrix */}
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setActiveTab('jobs')}
              className={`flex-1 py-1 rounded-lg font-bold transition-colors ${activeTab === 'jobs' ? 'bg-cyan-700 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Worker Jobs ({uiState.activeJobs.length})
            </button>
            <button
              onClick={() => setActiveTab('logMatrix')}
              className={`flex-1 py-1 rounded-lg font-bold transition-colors ${activeTab === 'logMatrix' ? 'bg-cyan-700 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Replicated Logs
            </button>
          </div>

          {/* Tab 1: Live Worker Jobs Execution */}
          {activeTab === 'jobs' && (
            <div className="flex-1 bg-slate-800/30 border border-slate-700/50 rounded-xl overflow-hidden flex flex-col shadow-inner">
              <div className="p-2 border-b border-slate-700/50 bg-slate-800/80 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Cpu size={13} className="text-cyan-400" /> Active Worker Execution
                </span>
                <CheckCircle2 size={13} className="text-emerald-500" />
              </div>
              <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
                {uiState.activeJobs.length === 0 ? (
                  <div className="text-center text-slate-500 text-xs mt-10">
                    No active tasks.<br />Dispatch a job from the left panel!
                  </div>
                ) : (
                  uiState.activeJobs.map((job) => (
                    <div
                      key={job.id}
                      className="bg-slate-900/90 border border-slate-800 p-2 rounded-lg text-xs space-y-1 shadow"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-200">{job.task}</span>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                          job.status === 'COMPLETED' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                          job.status === 'RUNNING' ? 'bg-cyan-950 text-cyan-300 border border-cyan-800 animate-pulse' :
                          job.status === 'COUNTDOWN' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                          'bg-rose-950 text-rose-300 border border-rose-800'
                        }`}>
                          {job.status === 'COUNTDOWN' ? `WAIT ${job.remaining.toFixed(1)}s` : job.status}
                        </span>
                      </div>

                      <div className="text-[10px] text-slate-400 flex justify-between font-mono">
                        <span>Worker: Node {job.workerNodeId}</span>
                        <span>ID: {job.id}</span>
                      </div>

                      {job.status === 'RUNNING' && (
                        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-cyan-400 h-full transition-all duration-75"
                            style={{ width: `${job.runProgress}%` }}
                          />
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Tab 2: Visual Log Entry Matrix */}
          {activeTab === 'logMatrix' && (
            <div className="flex-1 bg-slate-800/30 border border-slate-700/50 rounded-xl overflow-hidden flex flex-col shadow-inner">
              <div className="p-2 border-b border-slate-700/50 bg-slate-800/80 flex justify-between items-center">
                <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                  Per-Node Log Consistency
                </span>
                <span className="text-[10px] text-slate-500 font-mono">Green = Committed</span>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-2 font-mono text-[11px]">
                {uiState.nodes.map(node => (
                  <div key={node.id} className="bg-slate-900/80 p-2 rounded border border-slate-800">
                    <div className="flex justify-between items-center mb-1 text-[10px]">
                      <span className="font-bold text-slate-300">N{node.id} ({node.role})</span>
                      <span className="text-slate-500">Commit: {node.commitIndex}</span>
                    </div>
                    {node.log.length === 0 ? (
                      <span className="text-slate-600 text-[10px] italic">Log empty</span>
                    ) : (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {node.log.map((entry, idx) => (
                          <div
                            key={idx}
                            className={`px-1.5 py-0.5 rounded text-[10px] border ${
                              idx <= node.commitIndex
                                ? 'bg-emerald-950/70 border-emerald-700 text-emerald-300 font-bold'
                                : 'bg-slate-800 border-dashed border-amber-600 text-amber-300'
                            }`}
                            title={`Index ${idx} | Term ${entry.term} | ${entry.job.task}`}
                          >
                            T{entry.term}:{entry.job.task.slice(0, 5)}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
