import { useState, useEffect, useRef, useCallback } from "react";
import { createClient } from '@supabase/supabase-js';

// 1. Corrected Variables (Added quotes and const)
const SUPABASE_URL = "https://vbceemnhkvonohpvudcv.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_G7rpflSg9W_DYMwKY9emFg_DRAxQqH-";

// 2. Initialize Client
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
// ─── THEME ────────────────────────────────────────────────────────────────────
const T = {
  bg:        "#0b0f14",
  sidebar:   "#0e1318",
  panel:     "#131a22",
  panelHov:  "#1a2330",
  me:        "#1a6b3c",
  them:      "#1c2738",
  accent:    "#25d366",
  accent2:   "#128c7e",
  red:       "#e74c3c",
  yellow:    "#f1c40f",
  text:      "#e8edf3",
  sub:       "#8b95a1",
  border:    "#1e2d3d",
  glass:     "rgba(19,26,34,0.92)",
  online:    "#25d366",
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const rndColor = () => ["#e74c3c","#9b59b6","#f39c12","#1abc9c","#3498db","#e91e63","#e67e22","#16a085"][Math.floor(Math.random()*8)];
const initials = n => (n||"?").split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();
const timeStr  = () => new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
const EMOJIS   = ["😂","❤️","👍","🔥","😭","🙏","😍","😊","🎉","💯","😅","🤣","✨","😎","🥺","😢","💀","🤔","😤","😩","👀","🫶","💪","🙌","😱","🤩","😴","🥳","😡","👏","🫡","🤝","✅","🚀","💥","🌟","🎯","🏆","👋","❓"];
const AUTO_REPLIES = ["Haha bilkul! 😂","Sahi baat hai yaar 👍","Okay noted! 🙏","Wah kya baat hai! 🔥","Chal theek hai 😎","Bhai tu na... 🤣","💯 agree!","Haan haan, samjha! ✅","Acha suna! 😊","Kya scene hai bhai 🤔"];

// ─── STORAGE ──────────────────────────────────────────────────────────────────
const STORAGE_KEY = "wa_clone_identity";
const saveIdentity = (name, color) => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify({name, color})); } catch{} };
const loadIdentity = () => { try { const d = localStorage.getItem(STORAGE_KEY); return d ? JSON.parse(d) : null; } catch{ return null; } };

// ─── SHARED STATE SIMULATION (via storage events for same-origin multi-tabs) ──
const CHAT_KEY  = "wa_clone_chats";
const USERS_KEY = "wa_clone_users";
const saveChatState  = s => { try { localStorage.setItem(CHAT_KEY, JSON.stringify(s)); } catch{} };
const loadChatState  = ()  => { try { const d = localStorage.getItem(CHAT_KEY); return d ? JSON.parse(d) : null; } catch{ return null; } };
const saveUsers = u => { try { localStorage.setItem(USERS_KEY, JSON.stringify(u)); } catch{} };
const loadUsers = () => { try { const d = localStorage.getItem(USERS_KEY); return d ? JSON.parse(d) : []; } catch{ return []; } };

// ─── COMPONENTS ───────────────────────────────────────────────────────────────
function Avatar({ name, color, size=42, online=false }) {
  return (
    <div style={{position:"relative",flexShrink:0}}>
      <div style={{
        width:size, height:size, borderRadius:"50%",
        background:`linear-gradient(135deg,${color},${color}88)`,
        display:"flex", alignItems:"center", justifyContent:"center",
        fontSize:size*0.35, fontWeight:700, color:"#fff",
        fontFamily:"'Plus Jakarta Sans',sans-serif",
        boxShadow:`0 0 0 2px ${color}44, 0 2px 8px rgba(0,0,0,0.4)`,
        userSelect:"none",
      }}>{initials(name)}</div>
      {online && <div style={{
        position:"absolute", bottom:1, right:1,
        width:size*0.27, height:size*0.27, borderRadius:"50%",
        background:T.online, border:`2px solid ${T.sidebar}`,
      }}/>}
    </div>
  );
}

function TypingBubble() {
  return (
    <div style={{display:"flex",gap:5,padding:"12px 16px",alignItems:"center"}}>
      {[0,1,2].map(i=>(
        <div key={i} style={{
          width:7,height:7,borderRadius:"50%",background:T.accent,
          animation:`waBounce 1.2s ease ${i*0.2}s infinite`,
        }}/>
      ))}
    </div>
  );
}

function CallScreen({ contact, type, onEnd }) {
  const [sec, setSec] = useState(0);
  useEffect(()=>{ const t=setInterval(()=>setSec(s=>s+1),1000); return ()=>clearInterval(t); },[]);
  const fmt = s => `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
  return (
    <div style={{
      position:"fixed",inset:0,zIndex:500,
      background:`radial-gradient(ellipse at center, #0d2818 0%, #050b0e 100%)`,
      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
      gap:24,
    }}>
      {type==="video" && (
        <div style={{
          position:"absolute",inset:0,background:"#0a1a0f",
          display:"flex",alignItems:"center",justifyContent:"center",
          opacity:0.6,
        }}>
          <div style={{color:T.sub,fontSize:18}}>📷 Camera preview would show here</div>
        </div>
      )}
      <div style={{position:"relative",zIndex:1,textAlign:"center"}}>
        <Avatar name={contact?.name||"?"} color={contact?.color||"#25d366"} size={90} online />
        <div style={{color:T.text,fontSize:24,fontWeight:700,marginTop:20}}>{contact?.name}</div>
        <div style={{color:T.accent,fontSize:14,marginTop:6}}>{type==="video"?"Video Call":"Voice Call"} • {fmt(sec)}</div>
      </div>
      <div style={{display:"flex",gap:28,zIndex:1,marginTop:20}}>
        {[
          {icon:"🎤",label:"Mute"},
          {icon:"🔊",label:"Speaker"},
          {icon:type==="video"?"📷":"","label":"Cam",hide:type!=="video"},
        ].filter(b=>!b.hide).map(b=>(
          <div key={b.label} style={{textAlign:"center"}}>
            <button style={{
              width:58,height:58,borderRadius:"50%",
              background:"rgba(255,255,255,0.12)",border:"none",cursor:"pointer",
              fontSize:22,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",
            }}>{b.icon}</button>
            <div style={{color:T.sub,fontSize:11,marginTop:6}}>{b.label}</div>
          </div>
        ))}
        <div style={{textAlign:"center"}}>
          <button onClick={onEnd} style={{
            width:58,height:58,borderRadius:"50%",
            background:T.red,border:"none",cursor:"pointer",
            fontSize:22,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",
            boxShadow:`0 4px 20px rgba(231,76,60,0.6)`,
          }}>📵</button>
          <div style={{color:T.sub,fontSize:11,marginTop:6}}>End</div>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [setupDone, setSetupDone] = useState(false);
  const [myId, setMyId] = useState(null); 
  const [myName, setMyName] = useState("");
  const [myColor, setMyColor] = useState(rndColor());
  const [messages, setMessages] = useState({});
  const [contacts, setContacts] = useState(INITIAL_CONTACTS);
  const [activeId, setActiveId] = useState(null);
  const [input, setInput] = useState("");

  // ── 1. The Setup Trigger ──
  const handleStart = (nameInput) => {
    if (!nameInput.trim()) return;
    
    // Generate a unique ID for this session
    const newId = 'user_' + Math.random().toString(36).substr(2, 9);
    
    setMyId(newId);
    setMyName(nameInput);
    setSetupDone(true);
  };

  // ── 2. The Supabase Real-time Listener ──
  useEffect(() => {
    if (!setupDone || !myId) return;

    // Fetch initial history
    const fetchHistory = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .or(`sender_id.eq.${myId},receiver_id.eq.${myId}`)
        .order('created_at', { ascending: true });
      
      if (data) {
        const grouped = data.reduce((acc, msg) => {
          const chatPartner = msg.sender_id === myId ? msg.receiver_id : msg.sender_id;
          if (!acc[chatPartner]) acc[chatPartner] = [];
          acc[chatPartner].push({
            id: msg.id,
            text: msg.content,
            time: new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            fromMe: msg.sender_id === myId,
            type: msg.type,
            status: msg.status
          });
          return acc;
        }, {});
        setMessages(grouped);
      }
    };

    fetchHistory();

    // Subscribe to new messages
    const channel = supabase
      .channel('db-messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, 
        (payload) => {
          const msg = payload.new;
          if (msg.sender_id !== myId && msg.receiver_id !== myId) return;

          const chatPartner = msg.sender_id === myId ? msg.receiver_id : msg.sender_id;
          const formatted = {
            id: msg.id,
            text: msg.content,
            time: new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            fromMe: msg.sender_id === myId,
            type: msg.type,
            status: msg.status
          };

          setMessages(prev => ({
            ...prev,
            [chatPartner]: [...(prev[chatPartner] || []), formatted]
          }));
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [setupDone, myId]);

  // ... (rest of your component)
}
  // Identity setup
  const savedId = loadIdentity();
  const [myName,  setMyName]  = useState(savedId?.name  || "");
  const [myColor, setMyColor] = useState(savedId?.color || rndColor());
  const [nameInput, setNameInput] = useState("");
  const [setupDone, setSetupDone] = useState(!!savedId?.name);

  // Contacts & messages
  const [contacts,  setContacts]  = useState([]);
  const [messages,  setMessages]  = useState({});
  const [activeId,  setActiveId]  = useState(null);
  const [input,     setInput]     = useState("");
  const [search,    setSearch]    = useState("");

  // UI state
  const [showEmoji,    setShowEmoji]    = useState(false);
  const [reactionFor,  setReactionFor]  = useState(null); // msgId
  const [callState,    setCallState]    = useState(null);  // {type:"audio"|"video", contact}
  const [showDelete,   setShowDelete]   = useState(null);  // msgId
  const [imgPreview,   setImgPreview]   = useState(null);  // url
  const [sidebarOpen,  setSidebarOpen]  = useState(true);
  const [showProfile,  setShowProfile]  = useState(false);
  const [showAddChat,  setShowAddChat]  = useState(false);
  const [addName,      setAddName]      = useState("");
  const [newMsgAnim,   setNewMsgAnim]   = useState(null);
  const [unreadMap,    setUnreadMap]    = useState({});
  const [statusMsg,    setStatusMsg]    = useState(""); // top toast

  const messagesEnd = useRef(null);
  const inputRef    = useRef(null);
  const fileRef     = useRef(null);

  const active = contacts.find(c => c.id === activeId);
  const currentMsgs = messages[activeId] || [];
  const filtered = contacts.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  // ── Setup complete → register user ──────────────────────────────────────────
  const completeSetup = () => {
    const name = nameInput.trim();
    if (!name) return;
    const color = rndColor();
    setMyName(name);
    setMyColor(color);
    saveIdentity(name, color);

    // Register in shared users list
    const users = loadUsers();
    if (!users.find(u => u.name === name)) {
      const updated = [...users, { name, color, joinedAt: Date.now() }];
      saveUsers(updated);
    }
    setSetupDone(true);
    showToast(`Welcome, ${name}! 👋`);
  };

  // ── On first load after setup → build contact list from shared users ──────
  useEffect(() => {
    if (!setupDone || !myName) return;

    const allUsers = loadUsers();
    // contacts = everyone else who has joined
    const others = allUsers.filter(u => u.name !== myName);

    // Demo contacts if no real ones yet
    const demoContacts = others.length === 0 ? [
      { id:"demo1", name:"Rahul Sharma", color:"#e74c3c", online:true,  typing:false, lastMsg:"Bhai kal milte hain! 😄", time:"11:42 AM" },
      { id:"demo2", name:"Priya Singh",  color:"#9b59b6", online:true,  typing:false, lastMsg:"Photo dekhi? 😍",         time:"10:15 AM" },
      { id:"demo3", name:"Dev Squad 🔥", color:"#f39c12", online:false, typing:false, lastMsg:"Deploy ho gaya!",          time:"9:30 AM"  },
    ] : others.map(u => ({
      id: u.name,
      name: u.name,
      color: u.color,
      online: true,
      typing: false,
      lastMsg: "Say hello! 👋",
      time: "Now",
    }));

    setContacts(demoContacts);

    // Load saved chat state
    const saved = loadChatState();
    if (saved?.messages) setMessages(saved.messages);

    // Set demo messages
    if (!saved?.messages) {
      setMessages({
        demo1: [
          { id:"d1a", text:"Hey bhai! Kya hal hai?",       time:"11:30 AM", fromMe:false, type:"text",  status:"read", reactions:[], deleted:false },
          { id:"d1b", text:"Sab badhiya yaar 😊",          time:"11:31 AM", fromMe:true,  type:"text",  status:"read", reactions:["❤️"], deleted:false },
          { id:"d1c", text:"Bhai kal milte hain! 😄",      time:"11:42 AM", fromMe:false, type:"text",  status:"read", reactions:[], deleted:false },
        ],
        demo2: [
          { id:"d2a", text:"Priya! New dp daali?",         time:"10:10 AM", fromMe:true,  type:"text",  status:"read", reactions:[], deleted:false },
          { id:"d2b", text:"Haan! Kaisi lagi? 😊",         time:"10:12 AM", fromMe:false, type:"text",  status:"read", reactions:[], deleted:false },
          { id:"d2c", text:"Photo dekhi? 😍",              time:"10:15 AM", fromMe:false, type:"text",  status:"read", reactions:[], deleted:false },
        ],
        demo3: [
          { id:"d3a", text:"Code push karo sab! 🚀",       time:"9:00 AM",  fromMe:false, type:"text",  status:"read", reactions:[], deleted:false },
          { id:"d3b", text:"Done! PR raised ✅",            time:"9:15 AM",  fromMe:true,  type:"text",  status:"read", reactions:["👍"], deleted:false },
          { id:"d3c", text:"Deploy ho gaya!",               time:"9:30 AM",  fromMe:false, type:"text",  status:"read", reactions:[], deleted:false },
        ],
      });
    }

    setActiveId(demoContacts[0]?.id || null);
  }, [setupDone, myName]);

  // ── Real-time Messages (Replaces LocalStorage & Auto-reply) ──
  useEffect(() => {
    if (!setupDone || !myId) return;

    // 1. Fetch existing chat history from Supabase
    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(`sender_id.eq.${myId},receiver_id.eq.${myId}`)
        .order('created_at', { ascending: true });
      
      if (error) {
        console.error("Error fetching messages:", error);
        return;
      }
    
      // Group messages by contact ID
      const grouped = data.reduce((acc, msg) => {
        const chatPartner = msg.sender_id === myId ? msg.receiver_id : msg.sender_id;
        if (!acc[chatPartner]) acc[chatPartner] = [];
        acc[chatPartner].push({
          id: msg.id,
          text: msg.content,
          time: new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          fromMe: msg.sender_id === myId,
          type: msg.type,
          status: msg.status,
          reactions: [], // You can expand this later
          deleted: msg.is_deleted
        });
        return acc;
      }, {});
      setMessages(grouped);
    };

    fetchMessages();

    // 2. Subscribe to new incoming messages
    const channel = supabase
      .channel('realtime_chats')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, 
        (payload) => {
          const newMsg = payload.new;
          // Only care about messages involving me
          if (newMsg.sender_id !== myId && newMsg.receiver_id !== myId) return;

          const chatPartner = newMsg.sender_id === myId ? newMsg.receiver_id : newMsg.sender_id;
          
          const formattedMsg = {
            id: newMsg.id,
            text: newMsg.content,
            time: new Date(newMsg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            fromMe: newMsg.sender_id === myId,
            type: newMsg.type,
            status: newMsg.status,
            reactions: [],
            deleted: newMsg.is_deleted
          };

          setMessages(prev => ({
            ...prev,
            [chatPartner]: [...(prev[chatPartner] || []), formattedMsg]
          }));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [setupDone, myId]);
  // ── Auto-scroll ───────────────────────────────────────────────────────────────
  useEffect(() => { messagesEnd.current?.scrollIntoView({ behavior:"smooth" }); }, [currentMsgs.length, active?.typing]);

  // ── Clear unread on switch ────────────────────────────────────────────────────
  useEffect(() => {
    setUnreadMap(u => ({ ...u, [activeId]: 0 }));
    setContacts(prev => prev.map(c => c.id === activeId ? { ...c, unread: 0 } : c));
  }, [activeId]);

 
  // ── Toast helper ──────────────────────────────────────────────────────────────
  const showToast = msg => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 3000);
  };

  // ── Send message ──────────────────────────────────────────────────────────────
  const sendMsg = async (text) => {
    if (!text.trim() || !activeId || !myId) return;

    const { error } = await supabase.from('messages').insert([{
      sender_id: myId,
      receiver_id: activeId,
      content: text.trim(),
      type: "text",
      status: "sent"
    }]);

    if (!error) setInput("");
  };
    setMessages(prev => ({ ...prev, [activeId]: [...(prev[activeId]||[]), msg] }));
    setContacts(prev => prev.map(c =>
      c.id===activeId ? {...c, lastMsg: type==="text" ? text.trim() : `📎 ${type}`, time:"Now"} : c
    ));
    setInput(""); setShowEmoji(false);
    // tick to delivered after 1s
    setTimeout(() => {
      setMessages(prev => ({
        ...prev,
        [activeId]: prev[activeId].map(m => m.id===msg.id ? {...m,status:"delivered"} : m)
      }));
    }, 1000);
    inputRef.current?.focus();
  };

  // ── Delete message ────────────────────────────────────────────────────────────
  const deleteMsg = (msgId, forEveryone) => {
    setMessages(prev => ({
      ...prev,
      [activeId]: prev[activeId].map(m =>
        m.id===msgId ? {...m, deleted:true, text: forEveryone ? "This message was deleted" : m.text } : m
      )
    }));
    setShowDelete(null);
    showToast(forEveryone ? "Message deleted for everyone" : "Message deleted for you");
  };

  // ── React to message ──────────────────────────────────────────────────────────
  const addReaction = (msgId, emoji) => {
    setMessages(prev => ({
      ...prev,
      [activeId]: prev[activeId].map(m =>
        m.id===msgId ? {
          ...m,
          reactions: m.reactions.includes(emoji)
            ? m.reactions.filter(r=>r!==emoji)
            : [...m.reactions, emoji]
        } : m
      )
    }));
    setReactionFor(null);
  };

  // ── File upload ───────────────────────────────────────────────────────────────
  const handleFile = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const url = ev.target.result;
      const isVideo = file.type.startsWith("video");
      const isImage = file.type.startsWith("image");
      const type = isVideo ? "video" : isImage ? "image" : "file";
      sendMsg(file.name, type, url);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  // ── Add new chat ──────────────────────────────────────────────────────────────
  const addContact = () => {
    const name = addName.trim();
    if (!name) return;
    const newC = { id: Date.now()+"c", name, color:rndColor(), online:true, typing:false, lastMsg:"Say hello! 👋", time:"Now" };
    setContacts(prev => [newC, ...prev]);
    setMessages(prev => ({ ...prev, [newC.id]: [] }));
    setActiveId(newC.id);
    setShowAddChat(false);
    setAddName("");
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER: Setup Screen
  // ─────────────────────────────────────────────────────────────────────────────
  if (!setupDone) {
    return (
      <div style={{
        width:"100%", height:"100vh", display:"flex", alignItems:"center", justifyContent:"center",
        background:`radial-gradient(ellipse at 30% 30%, #0d2218 0%, #050b0e 70%)`,
        fontFamily:"'Plus Jakarta Sans', sans-serif",
      }}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');*{box-sizing:border-box;margin:0;padding:0}`}</style>
        <div style={{
          background:T.panel, borderRadius:28, padding:"48px 44px", width:380,
          border:`1px solid ${T.border}`, textAlign:"center",
          boxShadow:"0 24px 80px rgba(0,0,0,0.8)",
          animation:"waFadeUp 0.4s ease",
        }}>
          <style>{`@keyframes waFadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}`}</style>
          <div style={{fontSize:52,marginBottom:12}}>💬</div>
          <div style={{color:T.text,fontSize:24,fontWeight:800,marginBottom:6}}>Welcome!</div>
          <div style={{color:T.sub,fontSize:13,marginBottom:32,lineHeight:1.6}}>
            Enter your name to join.<br/>
            Your friends will see this name when you message them.
          </div>
          <div style={{
            display:"flex",alignItems:"center",gap:12,
            background:T.bg,border:`1px solid ${T.border}`,
            borderRadius:14,padding:"12px 16px",marginBottom:20,
          }}>
            <span style={{fontSize:20}}>👤</span>
            <input
              value={nameInput}
              onChange={e=>setNameInput(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&completeSetup()}
              placeholder="Your name (e.g. Rahul)"
              autoFocus
              style={{
                background:"none",border:"none",outline:"none",
                color:T.text,fontSize:15,width:"100%",
                fontFamily:"'Plus Jakarta Sans',sans-serif",
              }}
            />
          </div>
          <button onClick={completeSetup} style={{
            width:"100%",padding:"14px",borderRadius:14,
            background:`linear-gradient(135deg,${T.accent},${T.accent2})`,
            border:"none",color:"#000",cursor:"pointer",
            fontSize:15,fontWeight:700,
            fontFamily:"'Plus Jakarta Sans',sans-serif",
            boxShadow:`0 6px 24px rgba(37,211,102,0.4)`,
            transition:"transform 0.15s",
          }}
            onMouseEnter={e=>e.target.style.transform="scale(1.02)"}
            onMouseLeave={e=>e.target.style.transform="scale(1)"}
          >
            Continue →
          </button>
          <div style={{color:T.sub,fontSize:11,marginTop:16}}>
            🔒 Your name is stored locally & shared only with your friends on this app
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER: Main App
  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div style={{width:"100%",height:"100vh",display:"flex",background:T.bg,fontFamily:"'Plus Jakarta Sans',sans-serif",overflow:"hidden",position:"relative"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:3px} ::-webkit-scrollbar-thumb{background:#1e2d3d;border-radius:4px}
        @keyframes waBounce{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-6px)}}
        @keyframes waFade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        @keyframes waSlide{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:translateX(0)}}
        @keyframes waToast{0%{opacity:0;transform:translateY(-10px)}10%{opacity:1;transform:translateY(0)}85%{opacity:1}100%{opacity:0}}
        @keyframes waPulse{0%,100%{opacity:1}50%{opacity:0.4}}
        .wa-contact:hover{background:${T.panelHov}!important}
        .wa-icon:hover{background:rgba(255,255,255,0.07)!important;color:${T.text}!important}
        .wa-send:hover{transform:scale(1.06)!important;box-shadow:0 4px 20px rgba(37,211,102,0.5)!important}
        .wa-emoji-btn:hover{transform:scale(1.35)!important}
        .wa-msg:hover .wa-msg-menu{opacity:1!important}
        .wa-msg-menu{opacity:0;transition:opacity 0.15s}
      `}</style>

      {/* CALL SCREEN */}
      {callState && <CallScreen contact={callState.contact} type={callState.type} onEnd={()=>{ setCallState(null); showToast("Call ended"); }} />}

      {/* TOAST */}
      {statusMsg && (
        <div style={{
          position:"fixed",top:18,left:"50%",transform:"translateX(-50%)",
          background:T.panel,color:T.text,padding:"10px 22px",borderRadius:30,
          fontSize:13,fontWeight:600,zIndex:999,
          border:`1px solid ${T.border}`,
          boxShadow:"0 6px 24px rgba(0,0,0,0.5)",
          animation:"waToast 3s ease forwards",
        }}>{statusMsg}</div>
      )}

      {/* IMAGE/VIDEO PREVIEW MODAL */}
      {imgPreview && (
        <div style={{
          position:"fixed",inset:0,background:"rgba(0,0,0,0.9)",zIndex:600,
          display:"flex",alignItems:"center",justifyContent:"center",
          cursor:"zoom-out",
        }} onClick={()=>setImgPreview(null)}>
          {imgPreview.type==="video"
            ? <video src={imgPreview.url} controls style={{maxWidth:"90vw",maxHeight:"90vh",borderRadius:12}} />
            : <img src={imgPreview.url} alt="" style={{maxWidth:"90vw",maxHeight:"90vh",borderRadius:12,objectFit:"contain"}} />
          }
          <button onClick={()=>setImgPreview(null)} style={{
            position:"absolute",top:20,right:24,background:"rgba(255,255,255,0.15)",
            border:"none",color:"#fff",fontSize:24,cursor:"pointer",
            borderRadius:"50%",width:44,height:44,display:"flex",alignItems:"center",justifyContent:"center",
          }}>✕</button>
        </div>
      )}

      {/* DELETE CONFIRM MODAL */}
      {showDelete && (
        <div style={{
          position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",zIndex:400,
          display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(4px)",
        }}>
          <div style={{
            background:T.panel,borderRadius:20,padding:28,width:300,
            border:`1px solid ${T.border}`,boxShadow:"0 20px 60px rgba(0,0,0,0.7)",
            animation:"waFade 0.2s ease",
          }}>
            <div style={{color:T.text,fontSize:17,fontWeight:700,marginBottom:8}}>🗑️ Delete Message</div>
            <div style={{color:T.sub,fontSize:13,marginBottom:22}}>Choose how you'd like to delete this message.</div>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              <button onClick={()=>deleteMsg(showDelete,false)} style={{
                padding:"12px",borderRadius:12,background:T.bg,
                border:`1px solid ${T.border}`,color:T.text,cursor:"pointer",
                fontSize:13,fontWeight:600,fontFamily:"'Plus Jakarta Sans',sans-serif",
              }}>Delete for Me</button>
              <button onClick={()=>deleteMsg(showDelete,true)} style={{
                padding:"12px",borderRadius:12,background:`${T.red}22`,
                border:`1px solid ${T.red}55`,color:T.red,cursor:"pointer",
                fontSize:13,fontWeight:600,fontFamily:"'Plus Jakarta Sans',sans-serif",
              }}>Delete for Everyone</button>
              <button onClick={()=>setShowDelete(null)} style={{
                padding:"12px",borderRadius:12,background:"none",
                border:`1px solid ${T.border}`,color:T.sub,cursor:"pointer",
                fontSize:13,fontFamily:"'Plus Jakarta Sans',sans-serif",
              }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* REACTION PICKER */}
      {reactionFor && (
        <div style={{
          position:"fixed",inset:0,zIndex:300,display:"flex",alignItems:"center",justifyContent:"center",
        }} onClick={()=>setReactionFor(null)}>
          <div style={{
            background:T.panel,borderRadius:24,padding:16,
            border:`1px solid ${T.border}`,display:"flex",flexWrap:"wrap",
            gap:8,maxWidth:320,boxShadow:"0 12px 40px rgba(0,0,0,0.7)",
            animation:"waFade 0.15s ease",
          }} onClick={e=>e.stopPropagation()}>
            <div style={{width:"100%",color:T.sub,fontSize:11,paddingBottom:4}}>React to message</div>
            {EMOJIS.map(e=>(
              <button key={e} className="wa-emoji-btn" onClick={()=>addReaction(reactionFor,e)} style={{
                background:"none",border:"none",cursor:"pointer",fontSize:22,
                transition:"transform 0.12s",padding:4,
              }}>{e}</button>
            ))}
          </div>
        </div>
      )}

      {/* ADD CHAT MODAL */}
      {showAddChat && (
        <div style={{
          position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",zIndex:400,
          display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(4px)",
        }} onClick={()=>setShowAddChat(false)}>
          <div style={{
            background:T.panel,borderRadius:24,padding:32,width:320,
            border:`1px solid ${T.border}`,boxShadow:"0 20px 60px rgba(0,0,0,0.7)",
            animation:"waFade 0.2s ease",
          }} onClick={e=>e.stopPropagation()}>
            <div style={{color:T.text,fontSize:18,fontWeight:700,marginBottom:20}}>✏️ New Chat</div>
            <input value={addName} onChange={e=>setAddName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addContact()}
              placeholder="Contact name..."
              autoFocus
              style={{
                width:"100%",background:T.bg,border:`1px solid ${T.border}`,borderRadius:12,
                padding:"12px 16px",color:T.text,fontSize:14,outline:"none",
                fontFamily:"'Plus Jakarta Sans',sans-serif",marginBottom:14,
              }}
            />
            <div style={{display:"flex",gap:10}}>
              <button onClick={()=>setShowAddChat(false)} style={{flex:1,padding:"11px",borderRadius:12,background:T.bg,border:`1px solid ${T.border}`,color:T.sub,cursor:"pointer",fontFamily:"'Plus Jakarta Sans',sans-serif",fontSize:13}}>Cancel</button>
              <button onClick={addContact} style={{flex:1,padding:"11px",borderRadius:12,background:T.accent,border:"none",color:"#000",cursor:"pointer",fontWeight:700,fontFamily:"'Plus Jakarta Sans',sans-serif",fontSize:13}}>Start Chat</button>
            </div>
          </div>
        </div>
      )}

      {/* ── SIDEBAR ── */}
      <div style={{
        width:sidebarOpen?340:0,minWidth:sidebarOpen?340:0,
        height:"100%",background:T.sidebar,
        borderRight:`1px solid ${T.border}`,
        display:"flex",flexDirection:"column",
        transition:"all 0.28s cubic-bezier(0.4,0,0.2,1)",overflow:"hidden",
      }}>
        {/* Sidebar Header */}
        <div style={{padding:"14px 18px",display:"flex",alignItems:"center",justifyContent:"space-between",background:T.panel,borderBottom:`1px solid ${T.border}`}}>
          <div style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer"}} onClick={()=>setShowProfile(!showProfile)}>
            <Avatar name={myName} color={myColor} size={40} online />
            <div>
              <div style={{color:T.text,fontWeight:700,fontSize:14}}>{myName}</div>
              <div style={{color:T.accent,fontSize:11}}>● Active now</div>
            </div>
          </div>
          <div style={{display:"flex",gap:2}}>
            {[
              {icon:"✏️",title:"New Chat",   fn:()=>setShowAddChat(true)},
              {icon:"⚙️",title:"Settings",   fn:()=>showToast("Settings coming soon!")},
            ].map(b=>(
              <button key={b.icon} className="wa-icon" onClick={b.fn} title={b.title} style={{
                background:"none",border:"none",cursor:"pointer",color:T.sub,
                padding:"7px",borderRadius:10,fontSize:17,transition:"all 0.15s",
              }}>{b.icon}</button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div style={{padding:"10px 14px",borderBottom:`1px solid ${T.border}`}}>
          <div style={{display:"flex",alignItems:"center",gap:8,background:T.panel,borderRadius:12,padding:"8px 14px",border:`1px solid ${T.border}`}}>
            <span style={{color:T.sub,fontSize:14}}>🔍</span>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search or start new chat"
              style={{background:"none",border:"none",outline:"none",color:T.text,fontSize:13,width:"100%",fontFamily:"'Plus Jakarta Sans',sans-serif"}}
            />
          </div>
        </div>

        {/* Contacts */}
        <div style={{flex:1,overflowY:"auto"}}>
          {filtered.map(c=>(
            <div key={c.id} className="wa-contact" onClick={()=>setActiveId(c.id)} style={{
              display:"flex",alignItems:"center",gap:12,padding:"11px 16px",cursor:"pointer",
              background:activeId===c.id?T.panelHov:"transparent",
              borderLeft:activeId===c.id?`3px solid ${T.accent}`:"3px solid transparent",
              transition:"all 0.12s ease",animation:"waSlide 0.25s ease",
            }}>
              <Avatar name={c.name} color={c.color} size={48} online={c.online} />
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div style={{color:T.text,fontWeight:600,fontSize:14}}>{c.name}</div>
                  <div style={{color:c.unread>0?T.accent:T.sub,fontSize:11}}>{c.time}</div>
                </div>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:2}}>
                  <div style={{color:c.typing?T.accent:T.sub,fontSize:12,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:185,fontStyle:c.typing?"italic":"normal"}}>
                    {c.typing?"typing...":c.lastMsg}
                  </div>
                  {(unreadMap[c.id]||0)>0&&(
                    <div style={{background:T.accent,color:"#000",fontSize:10,fontWeight:800,minWidth:18,height:18,borderRadius:9,display:"flex",alignItems:"center",justifyContent:"center",padding:"0 4px"}}>
                      {unreadMap[c.id]}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {/* Info card */}
          <div style={{margin:14,padding:"12px 14px",background:T.panel,borderRadius:14,border:`1px solid ${T.border}`}}>
            <div style={{color:T.accent,fontSize:12,fontWeight:700,marginBottom:6}}>👥 How sharing works</div>
            <div style={{color:T.sub,fontSize:11,lineHeight:1.7}}>
              Share your app URL with friends.<br/>
              When they open it, they set their name.<br/>
              <span style={{color:T.accent}}>You'll see them as a new contact!</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── CHAT PANEL ── */}
      <div style={{flex:1,display:"flex",flexDirection:"column",height:"100%",minWidth:0}}>

        {/* Chat Header */}
        <div style={{padding:"10px 18px",display:"flex",alignItems:"center",gap:14,background:T.panel,borderBottom:`1px solid ${T.border}`,boxShadow:"0 2px 16px rgba(0,0,0,0.3)"}}>
          <button className="wa-icon" onClick={()=>setSidebarOpen(!sidebarOpen)} style={{background:"none",border:"none",cursor:"pointer",color:T.sub,fontSize:20,padding:"5px 8px",borderRadius:8,transition:"all 0.15s"}}>
            {sidebarOpen?"◀":"▶"}
          </button>
          {active && <Avatar name={active.name} color={active.color} size={40} online={active.online} />}
          <div style={{flex:1,cursor:"pointer"}} onClick={()=>showToast(`Viewing ${active?.name}'s profile`)}>
            <div style={{color:T.text,fontWeight:700,fontSize:14}}>{active?.name||"Select a chat"}</div>
            <div style={{color:active?.typing?T.accent:active?.online?T.online:T.sub,fontSize:11,animation:active?.typing?"waPulse 1s infinite":"none"}}>
              {active?.typing?"typing...":active?.online?"online":"last seen recently"}
            </div>
          </div>
          <div style={{display:"flex",gap:2}}>
            {[
              {icon:"📹",title:"Video call", fn:()=>setCallState({type:"video",contact:active})},
              {icon:"📞",title:"Voice call", fn:()=>setCallState({type:"audio",contact:active})},
              {icon:"🔍",title:"Search",     fn:()=>showToast("Search in chat coming soon!")},
              {icon:"⋮", title:"More",       fn:()=>showToast("More options coming soon!")},
            ].map(b=>(
              <button key={b.icon} className="wa-icon" onClick={b.fn} title={b.title} style={{background:"none",border:"none",cursor:"pointer",color:T.sub,fontSize:b.icon==="⋮"?20:17,padding:"8px",borderRadius:10,transition:"all 0.15s"}}>
                {b.icon}
              </button>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div style={{
          flex:1,overflowY:"auto",padding:"16px 20px",
          background:`radial-gradient(ellipse at 15% 80%, #0d1f12 0%, ${T.bg} 55%)`,
          display:"flex",flexDirection:"column",gap:2,
        }}>
          <div style={{display:"flex",alignItems:"center",gap:12,margin:"4px 0 16px"}}>
            <div style={{flex:1,height:1,background:T.border}}/>
            <div style={{color:T.sub,fontSize:10,padding:"4px 12px",background:T.panel,borderRadius:20,border:`1px solid ${T.border}`}}>Today</div>
            <div style={{flex:1,height:1,background:T.border}}/>
          </div>

          {currentMsgs.map((msg)=>(
            <div key={msg.id} className="wa-msg" style={{
              display:"flex",justifyContent:msg.fromMe?"flex-end":"flex-start",
              marginBottom:msg.reactions.length?16:2,
              animation:"waFade 0.18s ease",
              position:"relative",
            }}>
              {!msg.fromMe&&(
                <div style={{marginRight:7,alignSelf:"flex-end",marginBottom:msg.reactions.length?14:0}}>
                  <Avatar name={active?.name||"?"} color={active?.color||"#999"} size={26}/>
                </div>
              )}
              <div style={{maxWidth:"65%",position:"relative"}}>
                {/* Hover menu */}
                <div className="wa-msg-menu" style={{
                  position:"absolute",top:-34,
                  right:msg.fromMe?0:"auto",left:msg.fromMe?"auto":0,
                  display:"flex",gap:3,
                  background:T.panel,borderRadius:10,
                  padding:"4px 8px",border:`1px solid ${T.border}`,
                  zIndex:10,boxShadow:"0 4px 16px rgba(0,0,0,0.5)",
                }}>
                  <button onClick={()=>setReactionFor(msg.id)} title="React" style={{background:"none",border:"none",cursor:"pointer",fontSize:14,padding:2}}>😊</button>
                  <button onClick={()=>navigator.clipboard?.writeText(msg.text).then(()=>showToast("Copied!"))} title="Copy" style={{background:"none",border:"none",cursor:"pointer",fontSize:14,padding:2}}>📋</button>
                  {msg.fromMe&&!msg.deleted&&(
                    <button onClick={()=>setShowDelete(msg.id)} title="Delete" style={{background:"none",border:"none",cursor:"pointer",fontSize:14,padding:2,color:T.red}}>🗑️</button>
                  )}
                  <button onClick={()=>showToast("Forwarded! (demo)")} title="Forward" style={{background:"none",border:"none",cursor:"pointer",fontSize:14,padding:2}}>↗️</button>
                </div>

                {/* Bubble */}
                <div style={{
                  background:msg.deleted?T.them:msg.fromMe?T.me:T.them,
                  color:msg.deleted?T.sub:T.text,
                  padding:msg.type==="image"||msg.type==="video"?"6px":"10px 14px",
                  borderRadius:msg.fromMe?"18px 18px 4px 18px":"18px 18px 18px 4px",
                  fontSize:msg.deleted?12:14,lineHeight:1.5,
                  fontStyle:msg.deleted?"italic":"normal",
                  boxShadow:msg.fromMe?"0 2px 8px rgba(26,107,60,0.25)":"0 2px 8px rgba(0,0,0,0.3)",
                  border:`1px solid ${msg.fromMe?"#1a6b3c55":T.border}`,
                  overflow:"hidden",
                }}>
                  {/* Media content */}
                  {!msg.deleted && msg.type==="image" && msg.mediaUrl&&(
                    <div>
                      <img src={msg.mediaUrl} alt="" style={{maxWidth:260,maxHeight:220,borderRadius:12,cursor:"zoom-in",display:"block",objectFit:"cover"}} onClick={()=>setImgPreview({url:msg.mediaUrl,type:"image"})}/>
                      {msg.text&&<div style={{padding:"8px 10px 4px",fontSize:13}}>{msg.text}</div>}
                    </div>
                  )}
                  {!msg.deleted && msg.type==="video" && msg.mediaUrl&&(
                    <div>
                      <div style={{position:"relative",cursor:"pointer"}} onClick={()=>setImgPreview({url:msg.mediaUrl,type:"video"})}>
                        <video src={msg.mediaUrl} style={{maxWidth:260,maxHeight:180,borderRadius:12,display:"block"}} muted/>
                        <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(0,0,0,0.3)",borderRadius:12}}>
                          <div style={{fontSize:32}}>▶️</div>
                        </div>
                      </div>
                      {msg.text&&<div style={{padding:"8px 10px 4px",fontSize:13}}>{msg.text}</div>}
                    </div>
                  )}
                  {!msg.deleted && msg.type==="file"&&(
                    <div style={{display:"flex",alignItems:"center",gap:10,padding:"4px 2px"}}>
                      <div style={{fontSize:28}}>📄</div>
                      <div>
                        <div style={{fontSize:13,fontWeight:600}}>{msg.text}</div>
                        <div style={{fontSize:11,color:T.sub}}>Document</div>
                      </div>
                    </div>
                  )}
                  {(msg.deleted || msg.type==="text") && (
                    <span>{msg.deleted?"🚫 "+msg.text:msg.text}</span>
                  )}

                  {/* Time + status */}
                  <div style={{display:"flex",justifyContent:"flex-end",alignItems:"center",gap:4,marginTop:msg.type!=="text"&&!msg.deleted?4:4,paddingTop:msg.type!=="text"&&!msg.deleted?"0":"2px"}}>
                    <span style={{color:T.sub,fontSize:10}}>{msg.time}</span>
                    {msg.fromMe&&!msg.deleted&&(
                      <span style={{color:msg.status==="read"?T.accent:msg.status==="delivered"?"#aaa":T.sub,fontSize:11}}>
                        {msg.status==="sent"?"✓":"✓✓"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Reactions */}
                {msg.reactions.length>0&&(
                  <div style={{
                    position:"absolute",bottom:-16,
                    right:msg.fromMe?8:"auto",left:msg.fromMe?"auto":8,
                    display:"flex",gap:2,background:T.panel,
                    borderRadius:20,padding:"2px 8px",
                    border:`1px solid ${T.border}`,fontSize:13,
                    boxShadow:"0 2px 8px rgba(0,0,0,0.4)",zIndex:5,
                    cursor:"pointer",
                  }} onClick={()=>setReactionFor(msg.id)}>
                    {[...new Set(msg.reactions)].map((r,i)=><span key={i}>{r}</span>)}
                    {msg.reactions.length>1&&<span style={{color:T.sub,fontSize:10,marginLeft:2}}>{msg.reactions.length}</span>}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {active?.typing&&(
            <div style={{display:"flex",alignItems:"flex-end",gap:8}}>
              <Avatar name={active.name} color={active.color} size={26}/>
              <div style={{background:T.them,borderRadius:"18px 18px 18px 4px",border:`1px solid ${T.border}`}}>
                <TypingBubble/>
              </div>
            </div>
          )}
          <div ref={messagesEnd}/>
        </div>

        {/* Emoji Picker */}
        {showEmoji&&(
          <div style={{padding:"10px 18px",background:T.panel,borderTop:`1px solid ${T.border}`,display:"flex",flexWrap:"wrap",gap:4}}>
            {EMOJIS.map(e=>(
              <button key={e} className="wa-emoji-btn" onClick={()=>setInput(i=>i+e)} style={{background:"none",border:"none",cursor:"pointer",fontSize:20,padding:4,transition:"transform 0.12s"}}>{e}</button>
            ))}
          </div>
        )}

        {/* Input Area */}
        <div style={{padding:"10px 16px",background:T.panel,borderTop:`1px solid ${T.border}`,display:"flex",alignItems:"flex-end",gap:8}}>
          <button onClick={()=>setShowEmoji(!showEmoji)} style={{background:"none",border:"none",cursor:"pointer",fontSize:22,padding:6,color:showEmoji?T.accent:T.sub,transition:"color 0.2s",flexShrink:0}}>😊</button>
          {/* Attachment */}
          <div style={{position:"relative",flexShrink:0}}>
            <button onClick={()=>fileRef.current?.click()} style={{background:"none",border:"none",cursor:"pointer",fontSize:20,padding:6,color:T.sub,transition:"color 0.15s"}} title="Attach file">📎</button>
            <input ref={fileRef} type="file" accept="image/*,video/*,.pdf,.doc,.docx,.txt" style={{display:"none"}} onChange={handleFile}/>
          </div>
          {/* Camera */}
          <button onClick={()=>showToast("Camera: use 📎 to attach photos from your device")} style={{background:"none",border:"none",cursor:"pointer",fontSize:20,padding:6,color:T.sub,flexShrink:0}}>📷</button>

          <div style={{flex:1,position:"relative"}}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e=>setInput(e.target.value)}
              onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMsg(input);}}}
              placeholder="Type a message..."
              rows={1}
              style={{
                width:"100%",background:T.bg,border:`1px solid ${T.border}`,
                borderRadius:14,padding:"11px 16px",color:T.text,fontSize:14,
                outline:"none",fontFamily:"'Plus Jakarta Sans',sans-serif",
                resize:"none",overflowY:"auto",maxHeight:120,lineHeight:1.5,
                transition:"border-color 0.2s",
              }}
              onFocus={e=>e.target.style.borderColor=T.accent}
              onBlur={e=>e.target.style.borderColor=T.border}
              onInput={e=>{e.target.style.height="auto";e.target.style.height=Math.min(e.target.scrollHeight,120)+"px";}}
            />
          </div>
          <button className="wa-send" onClick={()=>sendMsg(input)} style={{
            background:T.accent,border:"none",cursor:"pointer",
            width:46,height:46,borderRadius:"50%",
            display:"flex",alignItems:"center",justifyContent:"center",
            fontSize:20,flexShrink:0,
            boxShadow:`0 4px 16px rgba(37,211,102,0.35)`,
            transition:"all 0.18s",
          }}>➤</button>
        </div>
      </div>
    </div>
  );
}
