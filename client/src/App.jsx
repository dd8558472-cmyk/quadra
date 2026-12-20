import {useEffect,useRef,useState,useCallback} from 'react';

const P={
  home:'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  reels:'M4 4h16v16H4zM4 9h16M9 4l3 5M15 4l3 5M10 13l5 3-5 3z',
  plus:'M4 4h16v16H4zM12 8v8M8 12h8',
  user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  bell:'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0',
  settings:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.84 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
  heart:'M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z',
  comment:'M21 12a8 8 0 0 1-11.5 7.2L3 21l1.8-6A8 8 0 1 1 21 12z',
  bookmark:'M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z',
  trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  close:'M6 6l12 12M18 6L6 18',
  play:'M7 4l13 8-13 8z',
  poll:'M4 6h10M4 12h16M4 18h7',
  moon:'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',
  sun:'M12 3v2M12 19v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M3 12h2M19 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  shield:'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  pin:'M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z',
  eye:'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  star:'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'
};
const CATEGORIES=['All','Announcements','General','Events','Clubs','Study & Notes','Art & Design','Memes','Shoutouts'];
const POST_CATS=CATEGORIES.slice(2);
const FREE_MODES=[
  {id:'light',name:'Light Mode'},
  {id:'dark',name:'Dark Mode'}
];
const GLOW_MODES=[
  {id:'radium',name:'Radium Green',dot:'#39FF14',c1:'#39FF14',c2:'#00FF88'},
  {id:'cyan',name:'Radium Cyan',dot:'#00F5FF',c1:'#00F5FF',c2:'#00B4FF'},
  {id:'violet',name:'Radium Violet',dot:'#A855F7',c1:'#A855F7',c2:'#FF2E93'},
  {id:'amber',name:'Radium Gold',dot:'#FFD600',c1:'#FFD600',c2:'#FF6D00'},
  {id:'rose',name:'Radium Pink',dot:'#FF1E56',c1:'#FF1E56',c2:'#FF00AA'}
];
const ALL_MODES=[...FREE_MODES,...GLOW_MODES];
const MASCOT_LOGOS=[
  {id:'tom',name:'Tom'},
  {id:'jerry',name:'Jerry'},
  {id:'doraemon',name:'Doraemon'},
  {id:'nobita',name:'Nobita'},
  {id:'shizuka',name:'Shizuka'},
  {id:'dekisugi',name:'Dekisugi'},
  {id:'gian',name:'Gian'},
  {id:'suneo',name:'Suneo'}
];
const LOGO_MODES=[
  {id:'default',name:'Classic Quadra',free:true},
  ...MASCOT_LOGOS.map(m=>({...m,mascot:true,free:true})),
  ...GLOW_MODES.map(m=>({id:m.id,name:m.name,c1:m.c1,c2:m.c2,dot:m.dot,free:false}))
];

const Icon=({n,fill,s=22})=>(
  <svg viewBox="0 0 24 24" width={s} height={s} fill={fill?'currentColor':'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={P[n]}/>
  </svg>
);

const API_BASE=import.meta.env.VITE_API_URL||'';
const mediaUrl=u=>u?(u.startsWith('http')?u:API_BASE+u):null;
const setNativeAppIcon=id=>{try{window.Capacitor?.Plugins?.AppIcon?.setIcon?.({icon:id||'default'});}catch{}};

const api=async(path,method='GET',body,token)=>{
  const f=body instanceof FormData;
  const r=await fetch(API_BASE+'/api'+path,{
    method,
    body:body&&(f?body:JSON.stringify(body)),
    headers:{...(!f&&{'Content-Type':'application/json'}),...(token&&{Authorization:'Bearer '+token})}
  });
  const d=await r.json().catch(()=>({}));
  if(!r.ok)throw Object.assign(new Error(d.error||'Something went wrong'),{status:r.status});
  return d;
};

const ago=t=>{
  const m=Math.floor((Date.now()-new Date(t))/6e4);
  return m<1?'just now':m<60?m+'m':m<1440?Math.floor(m/60)+'h':Math.floor(m/1440)+'d';
};

const Avatar=({u,s=36})=>u?.avatar
  ?<img className="av" style={{width:s,height:s}} src={mediaUrl(u.avatar)} alt=""/>
  :<span className="av ph" style={{width:s,height:s,fontSize:s*.42}}>{(u?.username||'?')[0].toUpperCase()}</span>;

const LogoMark=({logoId='default',s=32,extraLogos=[]})=>{
  const custom=extraLogos.find(x=>x.id===logoId);
  if(custom)return <img src={mediaUrl(custom.image)} alt={custom.name} width={s} height={s} style={{borderRadius:'9px',objectFit:'cover',flex:'none'}}/>;
  const mascot=MASCOT_LOGOS.find(x=>x.id===logoId);
  if(mascot)return <img src={`/logos/${mascot.id}.jpg`} alt={mascot.name} width={s} height={s} style={{borderRadius:'9px',objectFit:'cover',flex:'none'}}/>;
  const m=GLOW_MODES.find(x=>x.id===logoId);
  if(m)return <img src={`/logos/${m.id}.jpg`} alt={m.name} width={s} height={s} style={{borderRadius:'9px',objectFit:'cover',flex:'none',boxShadow:`0 0 10px ${m.dot}`}}/>;
  return <img src="/quadra-logo.jpg" alt="Quadra logo" width={s} height={s} style={{borderRadius:'9px',objectFit:'cover',flex:'none'}}/>;
};

const Logo=({logoId='default',extraLogos=[]})=>(
  <div className="logo">
    <LogoMark logoId={logoId} s={32} extraLogos={extraLogos}/>
    Quadra
  </div>
);
const RoleBadge=({role})=>role==='principal'
  ?<span className="role-badge principal">Principal</span>
  :role==='teacher'
  ?<span className="role-badge teacher">Teacher</span>
  :null;

function Modal({open,onClose,labelledBy,children}){
  const ref=useRef();
  useEffect(()=>{
    const d=ref.current;
    if(!d)return;
    if(open&&!d.open)d.showModal();
    if(!open&&d.open)d.close();
  },[open]);

  useEffect(()=>{
    const d=ref.current;
    if(!d)return;
    const handleClose=()=>{d.returnValue='';onClose();};
    d.addEventListener('close',handleClose);
    let pressedOutside=false;
    const outside=e=>{const r=d.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;};
    const pd=e=>{pressedOutside=outside(e);};
    const pu=e=>{if(pressedOutside&&outside(e))d.close();};
    if(!('closedBy' in HTMLDialogElement.prototype)){
      d.addEventListener('pointerdown',pd);
      d.addEventListener('pointerup',pu);
    }
    return()=>{
      d.removeEventListener('close',handleClose);
      d.removeEventListener('pointerdown',pd);
      d.removeEventListener('pointerup',pu);
    };
  },[onClose]);

  if(!open)return null;
  return <dialog ref={ref} closedby="any" aria-labelledby={labelledBy}>{children}</dialog>;
}

function Auth({onAuth}){
  const [mode,setMode]=useState('register');
  const [f,setF]=useState({email:'',password:'',username:'',name:'',department:'',year:'',role:'student'});
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const set=k=>e=>setF({...f,[k]:e.target.value});
  const submit=async e=>{
    e.preventDefault();setBusy(true);setError('');
    try{onAuth(await api(`/auth/${mode}`,'POST',f));}
    catch(x){setError(x.message);}
    setBusy(false);
  };
  return(
    <main className="auth">
      <section>
        <Logo/>
        <h1>Your world, in <span>photos, reels &amp; polls.</span></h1>
        <p>Share moments, stories, reels, polls, and updates with everyone on Quadra.</p>
        <div className="auth-pills">
          <span className="auth-pill">24h Stories</span>
          <span className="auth-pill">Interactive Polls</span>
          <span className="auth-pill">Reels &amp; Photos</span>
          <span className="auth-pill">Open for Everyone</span>
        </div>
      </section>
      <form className="card auth-card" onSubmit={submit}>
        <h2>{mode==='register'?'Join Quadra':'Welcome back'}</h2>
        <label>Email<input type="email" required value={f.email} onChange={set('email')} placeholder="you@email.com"/></label>
        {mode==='register'&&<>
          <div className="row-2">
            <label>Full name<input value={f.name} onChange={set('name')} placeholder="Vishwa"/></label>
            <label>Username<input required value={f.username} onChange={set('username')} placeholder="vishwa.dev"/></label>
          </div>
          <div className="row-2">
            <label>Department (optional)<input value={f.department} onChange={set('department')} placeholder="Computer Science"/></label>
            <label>Batch / Year (optional)<input value={f.year} onChange={set('year')} placeholder="2027"/></label>
          </div>
          <label>I am a
            <select value={f.role} onChange={set('role')}>
              <option value="student">Student</option>
              <option value="teacher">Teacher / Faculty</option>
              <option value="principal">Principal</option>
            </select>
          </label>
        </>}
        <label>Password<input type="password" required value={f.password} onChange={set('password')} placeholder="At least 6 characters"/></label>
        {error&&<p className="error" role="alert">{error}</p>}
        <button className="btn" disabled={busy}>{busy?'Please wait...':mode==='register'?'Create account':'Log in'}</button>
        <button type="button" className="link" onClick={()=>{setMode(mode==='register'?'login':'register');setError('');}}>
          {mode==='register'?'Already have an account? Log in':'New here? Create an account'}
        </button>
      </form>
    </main>
  );
}

function StoriesBar({stories,me,onOpenStory,onAddStory}){
  const byAuthor=[];
  const seen=new Set();
  for(const s of stories){
    if(!seen.has(s.author.username)){seen.add(s.author.username);byAuthor.push(s);}
  }
  return(
    <div className="card stories" aria-label="Campus stories">
      <button type="button" className="story-btn" onClick={onAddStory}>
        <span className="story-ring add"><Avatar u={me} s={54}/><span className="story-plus">+</span></span>
        <span>Your story</span>
      </button>
      {byAuthor.map(s=>(
        <button key={s.id} type="button" className="story-btn" onClick={()=>onOpenStory(s)}>
          <span className={'story-ring'+(s.viewed?' seen':'')}><Avatar u={s.author} s={54}/></span>
          <span>{s.author.username}</span>
        </button>
      ))}
    </div>
  );
}

function PostCard({p,token,refresh,openUser,flash,onDeleted}){
  const [open,setOpen]=useState(false);
  const [c,setC]=useState('');
  const act=async(path,method='POST',body)=>{
    try{await api(path,method,body,token);refresh();return true;}
    catch(x){flash(x.message);return false;}
  };
  const send=async e=>{
    e.preventDefault();
    if(c.trim()&&await act(`/posts/${p.id}/comments`,'POST',{text:c}))setC('');
  };
  const sub=[p.author.department,p.author.year].filter(Boolean).join(' · ');
  return(
    <article className={'card post'+(p.isAnnouncement?' announcement':'')}>
      {(p.isAnnouncement||p.pinned)&&(
        <div className="pin-banner">
          <span>{p.isAnnouncement?'Official Announcement':'Pinned Post'}</span>
          {p.pinned&&<span>Pinned</span>}
        </div>
      )}
      <header>
        <button className="who" onClick={()=>openUser(p.author.username)}>
          <Avatar u={p.author}/>
          <span>
            <b>{p.author.username}</b><RoleBadge role={p.author.role}/>
            {p.isFavAuthor&&<span className="fav-badge">★ Fav</span>}
            {sub&&<span className="post-sub">{sub}</span>}
          </span>
        </button>
        <div className="post-meta">
          {p.category&&p.category!=='General'&&<span className="cat-badge">{p.category}</span>}
          <time>{ago(p.createdAt)}</time>
        </div>
      </header>
      {p.media&&(p.type==='reel'
        ?<video src={mediaUrl(p.media)} controls loop playsInline preload="metadata"/>
        :<img src={mediaUrl(p.media)} alt={`Post by ${p.author.username}`} loading="lazy"/>)}
      {!p.media&&!p.poll&&p.caption&&<div className="notice-body">{p.caption}</div>}
      {p.poll&&(
        <div className="poll">
          <h4>{p.poll.question}</h4>
          {p.poll.options.map((o,i)=>{
            const pct=p.poll.totalVotes?Math.round((o.votes/p.poll.totalVotes)*100):0;
            const voted=p.poll.votedIndex===i;
            return(
              <button key={i} type="button" className={'poll-opt'+(voted?' voted':'')} onClick={()=>act(`/posts/${p.id}/vote`,'POST',{optionIndex:i})}>
                {p.poll.votedIndex>=0&&<span className="poll-bar" style={{width:pct+'%'}}/>}
                <span>{o.text}</span>
                {p.poll.votedIndex>=0&&<small>{pct}%</small>}
              </button>
            );
          })}
          <span className="hint">{p.poll.totalVotes} {p.poll.totalVotes===1?'vote':'votes'}</span>
        </div>
      )}
      <div className="actions">
        <button className={'ic'+(p.liked?' liked':'')} aria-label="Like" aria-pressed={p.liked} onClick={()=>act(`/posts/${p.id}/like`)}>
          <Icon n="heart" fill={p.liked}/>
        </button>
        <button className="ic-btn" aria-label="Comments" onClick={()=>setOpen(!open)}>
          <Icon n="comment" s={20}/>
          <span>{p.comments.length>0?`${p.comments.length} ${p.comments.length===1?'Comment':'Comments'}`:'Comment'}</span>
        </button>
        <button className={'ic'+(p.saved?' saved':'')} aria-label="Save post" aria-pressed={p.saved} onClick={()=>act(`/posts/${p.id}/save`)}>
          <Icon n="bookmark" fill={p.saved}/>
        </button>
        {p.type==='reel'&&<span className="views-pill" title="Views"><Icon n="eye" s={16}/>{p.views||0}</span>}
        <span className="grow"/>
        {p.canPin&&<button className={'ic'+(p.pinned?' saved':'')} aria-label={p.pinned?'Unpin post':'Pin post'} title={p.pinned?'Unpin':'Pin to top'} onClick={()=>act(`/posts/${p.id}/pin`)}>
          <Icon n="pin" fill={p.pinned}/>
        </button>}
        {p.canModerate&&<button className="ic" aria-label="Delete post" title="Delete post" onClick={async()=>{if(await act(`/posts/${p.id}`,'DELETE')){onDeleted?.();flash('Post deleted');}}}>
          <Icon n="trash"/>
        </button>}
      </div>
      <p className="likes">{p.likes} {p.likes===1?'like':'likes'}</p>
      {p.caption&&(p.media||p.poll)&&<p className="cap"><b>{p.author.username}</b> {p.caption}</p>}
      {p.taggedUser&&<button type="button" className="tag-pill" onClick={()=>openUser(p.taggedUser)}>★ Tagged @{p.taggedUser}</button>}
      {open&&(
        <div className="comments">
          {p.comments.map((x,i)=><p key={i}><b>{x.username}</b> {x.text}</p>)}
          <form onSubmit={send}>
            <input value={c} maxLength={200} onChange={e=>setC(e.target.value)} placeholder="Add a comment" aria-label="Add a comment"/>
            <button className="btn small">Post</button>
          </form>
        </div>
      )}
    </article>
  );
}

function Reel({p,token,refresh,flash,openUser,onComment,mutedDefault}){
  const ref=useRef();
  const [muted,setMuted]=useState(mutedDefault);
  const [views,setViews]=useState(p.views||0);
  const viewedRef=useRef(false);
  useEffect(()=>{
    const v=ref.current;
    const io=new IntersectionObserver(([e])=>{
      if(e.isIntersecting){
        v.play().catch(()=>{});
        if(!viewedRef.current){
          viewedRef.current=true;
          api(`/posts/${p.id}/view`,'POST',{},token).then(r=>setViews(r.views)).catch(()=>{});
        }
      }else{v.pause();}
    },{threshold:.7});
    io.observe(v);
    return()=>io.disconnect();
  },[p.id,token]);
  const like=async()=>{try{await api(`/posts/${p.id}/like`,'POST',{},token);refresh();}catch(x){flash(x.message);}};
  return(
    <div className="reel">
      <video ref={ref} src={mediaUrl(p.media)} loop playsInline muted={muted} onClick={e=>{const v=e.target;v.paused?v.play():v.pause();setMuted(false);}}/>
      <div className="reel-info">
        <button className="who" onClick={()=>openUser(p.author.username)}><Avatar u={p.author} s={32}/><b>{p.author.username}</b>{p.isFavAuthor&&<span className="fav-badge">★ Fav</span>}</button>
        <p>{p.caption}</p>
      </div>
      <div className="reel-side">
        <button className={'ic'+(p.liked?' liked':'')} aria-label="Like" onClick={like}><Icon n="heart" fill={p.liked} s={28}/></button><span>{p.likes}</span>
        <button className="ic" aria-label="Comments" onClick={onComment}><Icon n="comment" s={28}/></button><span>{p.comments.length}</span>
        <Icon n="eye" s={24}/><span>{views}</span>
      </div>
    </div>
  );
}

function Feed({type,token,me,flash,openUser,openPost,onAddStory,onOpenStory}){
  const [posts,setPosts]=useState(null);
  const [stories,setStories]=useState([]);
  const [scope,setScope]=useState(me?.settings?.defaultFeed||'all');
  const [cat,setCat]=useState('All');

  useEffect(()=>{if(me?.settings?.defaultFeed)setScope(me.settings.defaultFeed);},[me?.settings?.defaultFeed]);

  const load=useCallback(()=>{
    const params=new URLSearchParams();
    if(type)params.set('type',type);
    if(!type&&scope==='following')params.set('feed','following');
    if(!type&&scope==='favorites')params.set('feed','favorites');
    if(!type&&cat!=='All')params.set('category',cat);
    const qs=params.toString();
    api('/posts'+(qs?'?'+qs:''),'GET',null,token).then(setPosts).catch(x=>flash(x.message));
    if(!type)api('/stories','GET',null,token).then(setStories).catch(()=>{});
  },[type,scope,cat,token]);

  useEffect(()=>{setPosts(null);load();},[load]);

  if(type==='reel'){
    if(!posts)return <p className="empty">Loading reels...</p>;
    if(!posts.length)return <p className="empty">No reels yet. Upload a video to post the first one.</p>;
    return(
      <section className="reels">
        {posts.map(p=><Reel key={p.id} p={p} token={token} refresh={load} flash={flash} openUser={openUser} onComment={()=>openPost(p.id)} mutedDefault={me?.settings?.mutedReels!==false}/>)}
      </section>
    );
  }

  return(
    <>
      <StoriesBar stories={stories} me={me} onAddStory={onAddStory} onOpenStory={s=>onOpenStory(s,load)}/>
      <div className="feed-bar">
        <div className="seg" role="tablist" aria-label="Feed scope">
          <button type="button" role="tab" aria-selected={scope==='all'} className={scope==='all'?'on':''} onClick={()=>setScope('all')}>All Posts</button>
          <button type="button" role="tab" aria-selected={scope==='following'} className={scope==='following'?'on':''} onClick={()=>setScope('following')}>Following</button>
          <button type="button" role="tab" aria-selected={scope==='favorites'} className={scope==='favorites'?'on':''} onClick={()=>setScope('favorites')}>★ Favorites</button>
        </div>
        <div className="pills" aria-label="Filter by category">
          {CATEGORIES.map(c=><button key={c} type="button" className={'pill'+(cat===c?' on':'')} onClick={()=>setCat(c)}>{c}</button>)}
        </div>
      </div>
      {!posts?<p className="empty">Loading feed...</p>:!posts.length?(
        <p className="empty">Nothing here yet. Tap Create to share a photo, reel, or campus poll!</p>
      ):(
        <section className="feed">
          {posts.map(p=><PostCard key={p.id} p={p} token={token} refresh={load} flash={flash} openUser={openUser}/>)}
        </section>
      )}
    </>
  );
}

function CreateModal({open,me,token,onClose,onDone,flash,stickers=[]}){
  const [file,setFile]=useState(null);
  const [caption,setCaption]=useState('');
  const [category,setCategory]=useState('General');
  const [hasPoll,setHasPoll]=useState(false);
  const [question,setQuestion]=useState('');
  const [opts,setOpts]=useState(['','']);
  const [isAnnouncement,setIsAnnouncement]=useState(false);
  const [pinned,setPinned]=useState(false);
  const [taggedUser,setTaggedUser]=useState('');
  const [busy,setBusy]=useState(false);
  const prev=file?URL.createObjectURL(file):null;
  const isStaff=['teacher','principal'].includes(me?.role);

  const reset=()=>{setFile(null);setCaption('');setCategory('General');setHasPoll(false);setQuestion('');setOpts(['','']);setIsAnnouncement(false);setPinned(false);setTaggedUser('');};
  const close=()=>{reset();onClose();};

  const share=async e=>{
    e.preventDefault();
    if(!file&&!hasPoll&&!isAnnouncement)return flash('Choose a photo/video or add a poll');
    if(isAnnouncement&&!caption.trim()&&!file)return flash('Write an announcement message or attach media');
    const fd=new FormData();
    if(file)fd.append('media',file);
    fd.append('caption',caption);
    fd.append('category',category);
    if(taggedUser.trim())fd.append('taggedUser',taggedUser.trim());
    if(isStaff){
      fd.append('isAnnouncement',String(isAnnouncement));
      fd.append('pinned',String(pinned));
    }
    if(hasPoll){
      const cleanOpts=opts.map(o=>o.trim()).filter(Boolean);
      if(!question.trim()||cleanOpts.length<2)return flash('Poll needs a question and at least 2 options');
      fd.append('poll',JSON.stringify({question:question.trim(),options:cleanOpts}));
    }
    setBusy(true);
    try{await api('/posts','POST',fd,token);flash('Shared with your campus');reset();onDone();}
    catch(x){flash(x.message);}
    setBusy(false);
  };

  return(
    <Modal open={open} onClose={close} labelledBy="create-title">
      <form className="card modal" onSubmit={share}>
        <header>
          <h1 id="create-title">New campus post</h1>
          <button type="button" className="ic" aria-label="Close" onClick={close}><Icon n="close"/></button>
        </header>
        {prev?(file.type.startsWith('video')?<video src={prev} controls/>:<img src={prev} alt="Preview"/>):(
          <label className="drop">
            <Icon n="plus" s={36}/>
            <span>Choose a photo or video</span>
            <input type="file" accept="image/*,video/*" hidden onChange={e=>setFile(e.target.files[0])}/>
          </label>
        )}
        <div className="row-2">
          <label>Category
            <select value={category} onChange={e=>setCategory(e.target.value)}>
              {POST_CATS.map(c=><option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label>Optional Poll
            <button type="button" className={'btn small'+(hasPoll?'':' ghost')} onClick={()=>setHasPoll(!hasPoll)}>
              <Icon n="poll" s={16}/> {hasPoll?'Remove poll':'Add a poll'}
            </button>
          </label>
        </div>
        {hasPoll&&(
          <div className="poll-build">
            <input value={question} maxLength={120} onChange={e=>setQuestion(e.target.value)} placeholder="Ask your campus a question..."/>
            {opts.map((o,i)=>(
              <input key={i} value={o} maxLength={60} onChange={e=>{const n=[...opts];n[i]=e.target.value;setOpts(n);}} placeholder={`Option ${i+1}`}/>
            ))}
            {opts.length<4&&<button type="button" className="link" onClick={()=>setOpts([...opts,''])}>+ Add option</button>}
          </div>
        )}
        {isStaff&&(
          <div className="poll-build">
            <div className="row-between">
              <div><b>Official Announcement</b><small>Highlight for all students in {me.college}</small></div>
              <Toggle checked={isAnnouncement} label="Official Announcement" onChange={setIsAnnouncement}/>
            </div>
            <div className="row-between">
              <div><b>Pin to top of feed</b><small>Keep this post at the top of the campus feed</small></div>
              <Toggle checked={pinned} label="Pin to top" onChange={setPinned}/>
            </div>
          </div>
        )}
        {stickers.length>0&&(
          <div>
            <span className="hint" style={{display:'block',marginBottom:6}}>Add a sticker to caption</span>
            <div className="pills">
              {stickers.map(s=>(
                <button key={s.id} type="button" className="pill" onClick={()=>setCaption(c=>(c+' '+s.name).trim())}>
                  <img src={mediaUrl(s.image)} alt={s.name} width="18" height="18" style={{verticalAlign:'middle',borderRadius:4,marginRight:4}}/>{s.name}
                </button>
              ))}
            </div>
          </div>
        )}
        <label>Tag Favorite Person (optional)<input value={taggedUser} maxLength={25} onChange={e=>setTaggedUser(e.target.value)} placeholder="@username"/></label>
        <textarea value={caption} maxLength={300} onChange={e=>setCaption(e.target.value)} placeholder={isAnnouncement?'Write your official announcement...':'Write a caption...'} aria-label="Caption"/>
        <button className="btn" disabled={busy}>{busy?'Sharing...':'Share'}</button>
      </form>
    </Modal>
  );
}

function CreateStoryModal({open,token,onClose,onDone,flash}){
  const [file,setFile]=useState(null);
  const [caption,setCaption]=useState('');
  const [busy,setBusy]=useState(false);
  const prev=file?URL.createObjectURL(file):null;
  const close=()=>{setFile(null);setCaption('');onClose();};
  const submit=async e=>{
    e.preventDefault();
    if(!file)return flash('Choose a photo or video');
    setBusy(true);
    const fd=new FormData();
    fd.append('media',file);
    fd.append('caption',caption);
    try{await api('/stories','POST',fd,token);flash('Story posted for 24h');close();onDone();}
    catch(x){flash(x.message);}
    setBusy(false);
  };
  return(
    <Modal open={open} onClose={close} labelledBy="story-title">
      <form className="card modal" onSubmit={submit}>
        <header>
          <h1 id="story-title">Add to campus story</h1>
          <button type="button" className="ic" aria-label="Close" onClick={close}><Icon n="close"/></button>
        </header>
        {prev?(file.type.startsWith('video')?<video src={prev} controls/>:<img src={prev} alt="Story preview"/>):(
          <label className="drop">
            <Icon n="plus" s={36}/>
            <span>Pick a photo or short video (24h)</span>
            <input type="file" accept="image/*,video/*" hidden onChange={e=>setFile(e.target.files[0])}/>
          </label>
        )}
        <input value={caption} maxLength={120} onChange={e=>setCaption(e.target.value)} placeholder="Quick caption (optional)"/>
        <button className="btn" disabled={busy}>{busy?'Posting...':'Post story'}</button>
      </form>
    </Modal>
  );
}

function StoryViewerModal({story,token,onClose,onDeleted,flash}){
  useEffect(()=>{
    if(story&&!story.viewed)api(`/stories/${story.id}/view`,'POST',{},token).catch(()=>{});
  },[story,token]);
  const del=async()=>{
    try{await api(`/stories/${story.id}`,'DELETE',null,token);flash('Story deleted');onDeleted();onClose();}
    catch(x){flash(x.message);}
  };
  return(
    <Modal open={!!story} onClose={onClose} labelledBy="story-author">
      {story&&(
        <div className="story-view">
          {/\.(mp4|webm|mov)$/i.test(story.media)
            ?<video src={mediaUrl(story.media)} autoPlay controls playsInline/>
            :<img src={mediaUrl(story.media)} alt={story.caption||'Campus story'}/>}
          <div className="story-top">
            <div className="who"><Avatar u={story.author} s={32}/><b id="story-author">{story.author.username}</b><small>{ago(story.createdAt)}</small></div>
            <div style={{display:'flex',alignItems:'center'}}>
              <span className="story-views" title="Views"><Icon n="eye" s={15}/>{story.views||0}</span>
              {story.mine&&<button type="button" className="ic" style={{color:'#fff'}} aria-label="Delete story" onClick={del}><Icon n="trash" s={18}/></button>}
              <button type="button" className="ic" style={{color:'#fff'}} aria-label="Close" onClick={onClose}><Icon n="close" s={20}/></button>
            </div>
          </div>
          {story.caption&&<div className="story-cap">{story.caption}</div>}
        </div>
      )}
    </Modal>
  );
}

function Profile({username,token,flash,openPost,onOpenSettings}){
  const [d,setD]=useState(null);
  const [saved,setSaved]=useState(null);
  const [tab,setTab]=useState('posts');

  const load=useCallback(()=>{
    api('/users/'+username,'GET',null,token).then(setD).catch(x=>flash(x.message));
  },[username,token]);

  useEffect(()=>{setD(null);setTab('posts');load();},[load]);
  useEffect(()=>{
    if(tab==='saved')api('/posts?saved=true','GET',null,token).then(setSaved).catch(()=>{});
  },[tab,token]);

  if(!d)return <p className="empty">Loading profile...</p>;
  const u=d.user;
  const follow=async()=>{try{await api(`/users/${u.username}/follow`,'POST',{},token);load();}catch(x){flash(x.message);}};
  const toggleFav=async()=>{try{await api(`/users/${u.username}/favorite`,'POST',{},token);load();}catch(x){flash(x.message);}};
  const list=tab==='saved'?(saved||[]):d.posts;

  return(
    <section className="profile">
      <div className="card p-head">
        <Avatar u={u} s={96}/>
        <div>
          <h2>{u.username}<RoleBadge role={u.role}/>{u.isFavorite&&<span className="fav-badge">★ Fav</span>}</h2>
          <p className="p-name">{u.name}</p>
          {(u.department||u.year)&&<p className="acad">{[u.department,u.year&&`Class of ${u.year}`].filter(Boolean).join(' · ')}</p>}
          {u.bio&&<p>{u.bio}</p>}
          {u.interests?.length>0&&(
            <div className="tags">{u.interests.map((t,i)=><span key={i} className="tag">{t}</span>)}</div>
          )}
          <div className="stats">
            <span><b>{d.posts.length}</b> posts</span>
            <span><b>{u.followers}</b> followers</span>
            <span><b>{u.following}</b> following</span>
          </div>
          <div className="p-actions">
            {u.isMe
              ?<button className="btn small" onClick={onOpenSettings}>Edit profile &amp; settings</button>
              :<>
                <button className={'btn small'+(u.isFollowing?' ghost':'')} onClick={follow}>{u.isFollowing?'Following':'Follow'}</button>
                <button className={'btn small'+(u.isFavorite?'':' ghost')} onClick={toggleFav}>{u.isFavorite?'★ Favorited':'☆ Favorite'}</button>
              </>}
          </div>
        </div>
      </div>

      {u.isMe&&(
        <div className="tabs">
          <button type="button" className={'tab'+(tab==='posts'?' on':'')} onClick={()=>setTab('posts')}>Posts</button>
          <button type="button" className={'tab'+(tab==='saved'?' on':'')} onClick={()=>setTab('saved')}>Saved</button>
        </div>
      )}

      {list.length?(
        <div className="grid">
          {list.map(p=>(
            <button key={p.id} className="tile" onClick={()=>openPost(p.id,load)} aria-label="Open post">
              {p.media
                ?(p.type==='reel'
                  ?<><video src={mediaUrl(p.media)+'#t=0.5'} preload="metadata" muted/><span className="badge"><Icon n="play" s={16} fill/></span></>
                  :<img src={mediaUrl(p.media)} alt="" loading="lazy"/>)
                :<div className="tile-poll">{p.poll?.question||'Campus Poll'}</div>}
            </button>
          ))}
        </div>
      ):<p className="empty">{tab==='saved'?'No saved posts yet. Bookmark notes, events, or memes to find them here.':'No posts yet.'}</p>}
    </section>
  );
}

function Search({token,openUser}){
  const [q,setQ]=useState('');
  const [r,setR]=useState([]);
  useEffect(()=>{
    const t=setTimeout(()=>api('/search?q='+encodeURIComponent(q),'GET',null,token).then(setR).catch(()=>{}),200);
    return()=>clearTimeout(t);
  },[q,token]);
  return(
    <section className="search">
      <input className="card" autoFocus value={q} onChange={e=>setQ(e.target.value)} placeholder="Search classmates by name, username, or department" aria-label="Search people"/>
      <p className="subhead">{q.trim()?'Search results':'People on Quadra'}</p>
      {r.map(u=>(
        <button key={u.username} className="card who row" onClick={()=>openUser(u.username)}>
          <div className="who">
            <Avatar u={u}/>
            <span>
              <b>{u.username}</b><RoleBadge role={u.role}/>
              <small>{[u.name,u.department,u.year].filter(Boolean).join(' · ')}</small>
            </span>
          </div>
          <span className="cat-badge">View</span>
        </button>
      ))}
      {!r.length&&<p className="empty">No classmates found.</p>}
    </section>
  );
}

function Notifications({token,openUser,openPost,onRead}){
  const [data,setData]=useState(null);
  const load=useCallback(()=>api('/notifications','GET',null,token).then(setData).catch(()=>{}),[token]);
  useEffect(()=>{load();},[load]);
  const markAll=async()=>{await api('/notifications/read','POST',{},token);load();onRead();};
  if(!data)return <p className="empty">Loading notifications...</p>;
  return(
    <section className="notifs">
      <div className="notif-head">
        <h2>Activity</h2>
        {data.unread>0&&<button type="button" className="btn small ghost" onClick={markAll}>Mark all read</button>}
      </div>
      {!data.items.length&&<p className="empty">No activity yet. Likes, comments, and new followers will appear here.</p>}
      {data.items.map(n=>(
        <button key={n.id} type="button" className={'notif-row'+(n.read?'':' unread')} onClick={()=>n.postId?openPost(n.postId):n.actor&&openUser(n.actor.username)}>
          <Avatar u={n.actor} s={40}/>
          <div>
            <b>{n.actor?.username||'Someone'}</b>{' '}
            {n.type==='like'&&'liked your post'}
            {n.type==='comment'&&`commented: "${n.text}"`}
            {n.type==='follow'&&'started following you'}
            <div className="hint">{ago(n.createdAt)}</div>
          </div>
        </button>
      ))}
    </section>
  );
}

function CampusAdmin({me,token,openUser,flash}){
  const [data,setData]=useState(null);
  const load=useCallback(()=>api('/campus/admin','GET',null,token).then(setData).catch(x=>flash(x.message)),[token]);
  useEffect(()=>{load();},[load]);

  const setRole=async(username,role)=>{
    try{await api(`/campus/users/${username}/role`,'PUT',{role},token);flash(`Updated @${username} to ${role}`);load();}
    catch(x){flash(x.message);}
  };

  const runCleanup=async()=>{
    try{
      const r=await api('/campus/cleanup','POST',{days:90},token);
      flash(`Cleaned ${r.postsRemoved} old posts & ${r.filesRemoved} unused files`);
      load();
    }catch(x){flash(x.message);}
  };

  if(!data)return <p className="empty">Loading campus dashboard...</p>;
  const {stats,members}=data;
  return(
    <section className="settings">
      <h2>Campus {me.role==='principal'?'Principal':'Faculty'} Dashboard</h2>
      <div className="admin-stats">
        <div className="stat-box"><b>{stats.totalUsers}</b><span>Total Members</span></div>
        <div className="stat-box"><b>{stats.students}</b><span>Students</span></div>
        <div className="stat-box"><b>{stats.teachers}</b><span>Teachers</span></div>
        <div className="stat-box"><b>{stats.totalPosts}</b><span>Posts</span></div>
        <div className="stat-box"><b>{stats.announcements}</b><span>Announcements</span></div>
        <div className="stat-box"><b>{stats.storageMB} MB</b><span>Media ({stats.fileCount} files)</span></div>
      </div>

      {me.role==='principal'&&(
        <div className="card set-card row-between">
          <div>
            <h3>Storage &amp; Database Maintenance</h3>
            <small>Expired stories &amp; old notifications auto-delete. You can also clear non-pinned posts older than 90 days.</small>
          </div>
          <button type="button" className="btn small ghost" onClick={runCleanup}>Clean up 90d+ posts</button>
        </div>
      )}

      <div className="card set-card">
        <h3>{me.role==='principal'?'Manage College Members & Roles':'College Directory'}</h3>
        <p className="hint">
          {me.role==='principal'
            ?'As Principal, you can assign Teacher or Principal roles and moderate any post or story in your college.'
            :'As Faculty, you can post Official Announcements, pin important updates, and moderate student posts.'}
        </p>
        {members.map(m=>(
          <div key={m.username} className="member-row">
            <button type="button" className="who" onClick={()=>openUser(m.username)}>
              <Avatar u={m} s={36}/>
              <span>
                <b>{m.username}</b><RoleBadge role={m.role}/>
                <span className="post-sub">{[m.name,m.department,m.year].filter(Boolean).join(' · ')}</span>
              </span>
            </button>
            {me.role==='principal'&&m.username!==me.username&&(
              <select style={{width:'auto'}} value={m.role} aria-label={`Role for ${m.username}`} onChange={e=>setRole(m.username,e.target.value)}>
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="principal">Principal</option>
              </select>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function Toggle({checked,onChange,label}){
  return(
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className="toggle" onClick={()=>onChange(!checked)}>
      <span className="toggle-thumb"/>
    </button>
  );
}

function UpgradeModal({open,pendingUpgrade,token,onClose,onUpgraded,flash,config}){
  const [busy,setBusy]=useState(false);
  const price=config?.proPrice??49;
  const payUrl=config?.paymentLink||'';
  const activate=async()=>{
    setBusy(true);
    try{
      const body={};
      if(pendingUpgrade?.glow)body.glow=pendingUpgrade.glow;
      if(pendingUpgrade?.logo)body.logo=pendingUpgrade.logo;
      if(!body.glow&&!body.logo)body.glow='radium';
      const user=await api('/me/upgrade','POST',body,token);
      localStorage.setItem('cg_glow',user.settings.glow||'default');
      localStorage.setItem('cg_logo',user.settings.logo||'default');
      if(user.settings.logo)setNativeAppIcon(user.settings.logo);
      onUpgraded(user);
      flash('Quadra Pro activated! Radium Glows & Logos unlocked');
      onClose();
    }catch(x){flash(x.message);}
    setBusy(false);
  };
  return(
    <Modal open={open} onClose={onClose} labelledBy="pro-title">
      <div className="card modal">
        <header>
          <h1 id="pro-title">Unlock Quadra Pro</h1>
          <button type="button" className="ic" aria-label="Close" onClick={onClose}><Icon n="close"/></button>
        </header>
        <p className="hint">Upgrade to <b>Quadra Pro</b> to unlock all <b>5 Radium Glow themes</b> (Light &amp; Dark) and premium <b>App Logos</b>:</p>
        <div className="theme-grid">
          {GLOW_MODES.map(m=>(
            <div key={m.id} className={'theme-opt'+(pendingUpgrade?.glow===m.id||pendingUpgrade?.logo===m.id?' on':'')}>
              <LogoMark logoId={m.id} s={26}/>
              <span>{m.name}</span>
            </div>
          ))}
        </div>
        <div className="pro-box">
          <div><b>Quadra Pro Monthly</b><small className="hint" style={{display:'block'}}>5 Radium Glows + Pro App Logos · ₹{price} / month</small></div>
          <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
            {payUrl&&<a className="btn small" href={payUrl} target="_blank" rel="noreferrer">Pay ₹{price}</a>}
            <button type="button" className={'btn small'+(payUrl?' ghost':'')} disabled={busy} onClick={activate}>
              {busy?'Activating...':payUrl?"I've Paid · Activate":`Pay ₹${price}/mo & Unlock`}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function AdminPortal({flash}){
  const [adminKey,setAdminKey]=useState(localStorage.getItem('cg_admin_key')||'');
  const [authed,setAuthed]=useState(false);
  const [data,setData]=useState(null);
  const [price,setPrice]=useState(49);
  const [payLink,setPayLink]=useState('');
  const [logoName,setLogoName]=useState('');
  const [logoFree,setLogoFree]=useState(false);
  const [logoFile,setLogoFile]=useState(null);
  const [logoUrl,setLogoUrl]=useState('');
  const [stkName,setStkName]=useState('');
  const [stkFile,setStkFile]=useState(null);
  const [stkUrl,setStkUrl]=useState('');

  const adm=async(path,method='GET',body,keyOverride)=>{
    const f=body instanceof FormData;
    const r=await fetch(API_BASE+'/api'+path,{
      method,
      body:body&&(f?body:JSON.stringify(body)),
      headers:{...(!f&&{'Content-Type':'application/json'}),'x-admin-key':keyOverride??adminKey}
    });
    const d=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(d.error||'Admin request failed');
    return d;
  };

  const load=useCallback(async(keyOverride)=>{
    try{
      const d=await adm('/admin/overview','GET',null,keyOverride);
      setData(d);setAuthed(true);
      setPrice(d.config.proPrice??49);
      setPayLink(d.config.paymentLink||'');
    }catch(x){
      setAuthed(false);
      if(keyOverride)flash(x.message);
    }
  },[adminKey]);

  useEffect(()=>{if(adminKey)load(adminKey);},[]);

  const signIn=e=>{
    e.preventDefault();
    localStorage.setItem('cg_admin_key',adminKey);
    load(adminKey);
  };

  const saveConfig=async e=>{
    e.preventDefault();
    try{await adm('/admin/config','PUT',{proPrice:Number(price),paymentLink:payLink});flash('Price & payment link updated');load();}
    catch(x){flash(x.message);}
  };

  const addLogo=async e=>{
    e.preventDefault();
    const fd=new FormData();
    fd.append('name',logoName);fd.append('free',String(logoFree));
    if(logoFile)fd.append('media',logoFile);else fd.append('imageUrl',logoUrl);
    try{await adm('/admin/logos','POST',fd);setLogoName('');setLogoFile(null);setLogoUrl('');flash('Logo added');load();}
    catch(x){flash(x.message);}
  };

  const addSticker=async e=>{
    e.preventDefault();
    const fd=new FormData();
    fd.append('name',stkName);
    if(stkFile)fd.append('media',stkFile);else fd.append('imageUrl',stkUrl);
    try{await adm('/admin/stickers','POST',fd);setStkName('');setStkFile(null);setStkUrl('');flash('Sticker added');load();}
    catch(x){flash(x.message);}
  };

  if(!authed)return(
    <main className="auth" style={{gridTemplateColumns:'1fr',maxWidth:440}}>
      <form className="card auth-card" onSubmit={signIn}>
        <Logo/>
        <h2>Quadra Admin Portal</h2>
        <label>Admin Key<input type="password" required value={adminKey} onChange={e=>setAdminKey(e.target.value)} placeholder="Enter admin key"/></label>
        <button className="btn">Open Admin Panel</button>
        <a className="link" href="/">Back to Quadra</a>
      </form>
    </main>
  );

  return(
    <main className="main">
      <section className="settings">
        <div className="row-between">
          <h2>Quadra Admin Control</h2>
          <a className="btn small ghost" href="/">Open App</a>
        </div>
        {data?.stats&&(
          <div className="admin-stats">
            <div className="stat-box"><b>{data.stats.users}</b><span>Users</span></div>
            <div className="stat-box"><b>{data.stats.proUsers}</b><span>Pro Users</span></div>
            <div className="stat-box"><b>{data.stats.posts}</b><span>Posts</span></div>
            <div className="stat-box"><b>{data.stats.storageMB} MB</b><span>Media</span></div>
          </div>
        )}

        <form className="card set-card" onSubmit={saveConfig}>
          <h3>Pricing &amp; Online Payment Link</h3>
          <div className="row-2">
            <label>Quadra Pro Price (₹ / month)<input type="number" min="0" max="99999" value={price} onChange={e=>setPrice(e.target.value)}/></label>
            <label>Online Payment Link (Razorpay / Stripe / UPI URL)<input type="url" value={payLink} onChange={e=>setPayLink(e.target.value)} placeholder="https://rzp.io/l/..."/></label>
          </div>
          <div><button className="btn small">Save Price &amp; Payment Link</button></div>
        </form>

        <form className="card set-card" onSubmit={addLogo}>
          <h3>Add Extra App Logo</h3>
          <div className="row-2">
            <label>Logo Name<input required value={logoName} onChange={e=>setLogoName(e.target.value)} placeholder="e.g. Pikachu"/></label>
            <label>Image URL (or upload below)<input value={logoUrl} onChange={e=>setLogoUrl(e.target.value)} placeholder="https://..."/></label>
          </div>
          <label>Upload Logo Image<input type="file" accept="image/*" onChange={e=>setLogoFile(e.target.files[0])}/></label>
          <div className="row-between">
            <span>Free for all users? (off = Pro only)</span>
            <Toggle checked={logoFree} label="Free logo" onChange={setLogoFree}/>
          </div>
          <div><button className="btn small">Add Logo</button></div>
          {data?.config?.extraLogos?.length>0&&(
            <div className="theme-grid">
              {data.config.extraLogos.map(l=>(
                <div key={l.id} className="theme-opt" style={{justifyContent:'space-between'}}>
                  <div className="logo-opt"><img src={mediaUrl(l.image)} alt={l.name} width="28" height="28" style={{borderRadius:8,objectFit:'cover'}}/><span>{l.name}</span></div>
                  <button type="button" className="ic" onClick={()=>adm(`/admin/logos/${l.id}`,'DELETE').then(()=>load())} aria-label="Remove logo"><Icon n="trash" s={16}/></button>
                </div>
              ))}
            </div>
          )}
        </form>

        <form className="card set-card" onSubmit={addSticker}>
          <h3>Add Stickers</h3>
          <div className="row-2">
            <label>Sticker Name<input required value={stkName} onChange={e=>setStkName(e.target.value)} placeholder="e.g. Cool Cat"/></label>
            <label>Image URL (or upload below)<input value={stkUrl} onChange={e=>setStkUrl(e.target.value)} placeholder="https://..."/></label>
          </div>
          <label>Upload Sticker Image<input type="file" accept="image/*" onChange={e=>setStkFile(e.target.files[0])}/></label>
          <div><button className="btn small">Add Sticker</button></div>
          {data?.config?.stickers?.length>0&&(
            <div className="theme-grid">
              {data.config.stickers.map(s=>(
                <div key={s.id} className="theme-opt" style={{justifyContent:'space-between'}}>
                  <div className="logo-opt"><img src={mediaUrl(s.image)} alt={s.name} width="28" height="28" style={{borderRadius:8,objectFit:'cover'}}/><span>{s.name}</span></div>
                  <button type="button" className="ic" onClick={()=>adm(`/admin/stickers/${s.id}`,'DELETE').then(()=>load())} aria-label="Remove sticker"><Icon n="trash" s={16}/></button>
                </div>
              ))}
            </div>
          )}
        </form>

        <div className="card set-card">
          <h3>Users ({data?.users?.length||0})</h3>
          {data?.users?.map(u=>(
            <div key={u.username} className="member-row">
              <div className="who"><Avatar u={u} s={32}/><span><b>@{u.username}</b><span className="post-sub">{u.name} · {u.pro?'PRO':'Free'}</span></span></div>
              <button type="button" className="btn small ghost" onClick={()=>adm(`/admin/users/${u.username}/pro`,'POST').then(()=>load())}>{u.pro?'Revoke Pro':'Grant Pro'}</button>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

function Settings({me,token,onMe,flash,logout,onUpgrade,config}){
  const [prof,setProf]=useState({
    name:me?.name||'',username:me?.username||'',bio:me?.bio||'',
    department:me?.department||'',year:me?.year||'',interests:(me?.interests||[]).join(', ')
  });
  const [avatar,setAvatar]=useState(null);
  const [prefs,setPrefs]=useState(me?.settings||{theme:'dark',glow:'default',logo:'default',defaultFeed:'all',showAcademic:true,mutedReels:true});
  const [pw,setPw]=useState({currentPassword:'',newPassword:''});
  const [busy,setBusy]=useState(false);
  const [updateInfo,setUpdateInfo]=useState(null);
  const [checking,setChecking]=useState(false);

  const checkUpdates=async()=>{
    setChecking(true);
    try{
      const r=await fetch(API_BASE+'/api/version',{cache:'no-store'});
      const d=await r.json();
      setUpdateInfo(d);
      if('caches' in window){const keys=await caches.keys();await Promise.all(keys.map(k=>caches.delete(k)));}
      flash(`Updated to v${d.version}! Reloading...`);
      setTimeout(()=>window.location.reload(),900);
    }catch{flash('Could not reach update server');}
    setChecking(false);
  };

  useEffect(()=>{if(me?.settings)setPrefs(me.settings);},[me?.settings]);

  const saveProfile=async e=>{
    e.preventDefault();setBusy(true);
    const fd=new FormData();
    Object.entries(prof).forEach(([k,v])=>fd.append(k,v));
    if(avatar)fd.append('avatar',avatar);
    try{onMe(await api('/me','PUT',fd,token));setAvatar(null);flash('Profile updated');}
    catch(x){flash(x.message);}
    setBusy(false);
  };

  const updatePref=async next=>{
    setPrefs(next);
    localStorage.setItem('cg_theme',next.theme||'dark');
    localStorage.setItem('cg_glow',next.glow||'default');
    localStorage.setItem('cg_logo',next.logo||'default');
    try{
      const updated=await api('/me','PUT',{settings:next},token);
      onMe(updated);
      if(next.logo!==me?.settings?.logo)setNativeAppIcon(next.logo||'default');
      flash('Preferences saved');
    }catch(x){flash(x.message);}
  };

  const changePassword=async e=>{
    e.preventDefault();
    try{await api('/me/password','PUT',pw,token);setPw({currentPassword:'',newPassword:''});flash('Password updated');}
    catch(x){flash(x.message);}
  };

  return(
    <section className="settings">
      <h2>Settings</h2>

      <div className="card set-card">
        <h3>Appearance &amp; Modes</h3>
        <div className="theme-grid">
          {FREE_MODES.map(m=>(
            <button key={m.id} type="button" className={'theme-opt'+(prefs.theme===m.id?' on':'')} onClick={()=>updatePref({...prefs,theme:m.id})}>
              <span className={'theme-swatch '+m.id}/>
              <span>{m.name}</span>
            </button>
          ))}
        </div>
        <div className="row-between">
          <div><b>Radium Glow Colours</b><small>{me?.pro?'Works in both Light & Dark mode (click active to reset)':'Paid add-on — works in both Light & Dark mode'}</small></div>
          {!me?.pro&&<button type="button" className="btn small" onClick={()=>onUpgrade({glow:'radium'})}>Unlock ₹{config?.proPrice??49}/mo</button>}
        </div>
        <div className="theme-grid">
          {GLOW_MODES.map(m=>(
            <button key={m.id} type="button" className={'theme-opt'+(prefs.glow===m.id?' on':'')+(!me?.pro?' locked':'')}
              onClick={()=>me?.pro?updatePref({...prefs,glow:prefs.glow===m.id?'default':m.id}):onUpgrade({glow:m.id})}>
              <span className={'theme-swatch '+m.id}/>
              <span>{m.name}</span>
              {!me?.pro&&<span className="pro-tag">PRO</span>}
            </button>
          ))}
        </div>
        <div className="row-between">
          <div><b>App Logo (Cartoon Mascots &amp; Glow)</b><small>Classic &amp; 8 Cartoon Mascots are free for all students</small></div>
        </div>
        <div className="theme-grid">
          {[...LOGO_MODES,...(config?.extraLogos||[])].map(l=>{
            const locked=!l.free&&!me?.pro;
            return(
              <button key={l.id} type="button" className={'theme-opt'+((prefs.logo||'default')===l.id?' on':'')+(locked?' locked':'')}
                onClick={()=>locked?onUpgrade({logo:l.id}):updatePref({...prefs,logo:l.id})}>
                <LogoMark logoId={l.id} s={30} extraLogos={config?.extraLogos||[]}/>
                <span>{l.name}</span>
                {locked&&<span className="pro-tag">PRO</span>}
              </button>
            );
          })}
        </div>
        <div className="row-between">
          <div><b>Default home feed</b><small>Choose what loads first when you open Home</small></div>
          <select style={{width:'auto'}} value={prefs.defaultFeed} onChange={e=>updatePref({...prefs,defaultFeed:e.target.value})}>
            <option value="all">All Campus</option>
            <option value="following">Following Only</option>
          </select>
        </div>
        <div className="row-between">
          <div><b>Mute reels by default</b><small>Start video reels muted until you tap them</small></div>
          <Toggle checked={prefs.mutedReels} label="Mute reels by default" onChange={v=>updatePref({...prefs,mutedReels:v})}/>
        </div>
      </div>

      <form className="card set-card" onSubmit={saveProfile}>
        <h3>Profile &amp; Campus Identity</h3>
        <div className="row-2">
          <label>Full name<input value={prof.name} onChange={e=>setProf({...prof,name:e.target.value})} maxLength={40}/></label>
          <label>Username<input value={prof.username} onChange={e=>setProf({...prof,username:e.target.value})} maxLength={20}/></label>
        </div>
        <div className="row-2">
          <label>Department / Major<input value={prof.department} onChange={e=>setProf({...prof,department:e.target.value})} placeholder="e.g. Computer Science"/></label>
          <label>Graduation Year<input value={prof.year} onChange={e=>setProf({...prof,year:e.target.value})} placeholder="e.g. 2027"/></label>
        </div>
        <label>Clubs &amp; Interests (comma separated)<input value={prof.interests} onChange={e=>setProf({...prof,interests:e.target.value})} placeholder="Robotics, Photography, Cricket"/></label>
        <label>Bio<textarea value={prof.bio} onChange={e=>setProf({...prof,bio:e.target.value})} maxLength={150}/></label>
        <label>Change profile photo<input type="file" accept="image/*" onChange={e=>setAvatar(e.target.files[0])}/></label>
        <div><button className="btn small" disabled={busy}>{busy?'Saving...':'Save profile'}</button></div>
      </form>

      <div className="card set-card">
        <h3>Privacy</h3>
        <div className="row-between">
          <div><b>Show department, year &amp; interests</b><small>Let classmates see your academic info on your profile</small></div>
          <Toggle checked={prefs.showAcademic} label="Show academic info" onChange={v=>updatePref({...prefs,showAcademic:v})}/>
        </div>
      </div>

      <form className="card set-card" onSubmit={changePassword}>
        <h3>Change Password</h3>
        <div className="row-2">
          <label>Current password<input type="password" required value={pw.currentPassword} onChange={e=>setPw({...pw,currentPassword:e.target.value})}/></label>
          <label>New password<input type="password" required value={pw.newPassword} onChange={e=>setPw({...pw,newPassword:e.target.value})} placeholder="Min 6 characters"/></label>
        </div>
        <div><button className="btn small">Update password</button></div>
      </form>

      <div className="card set-card">
        <div className="row-between">
          <div>
            <h3>App Updates</h3>
            <small>Pull new features instantly without uninstalling</small>
          </div>
          <button type="button" className="btn small" disabled={checking} onClick={checkUpdates}>
            {checking?'Updating...':'Check & Update'}
          </button>
        </div>
        {updateInfo&&(
          <div className="hint">
            <b>Latest: v{updateInfo.version}</b> — {updateInfo.features?.join(' · ')}
          </div>
        )}
        <div className="row-between">
          <small>Need native Android updates (new launcher icons)?</small>
          <a className="btn small ghost" href={(API_BASE||'https://campusgram-production.up.railway.app')+'/Quadra.apk'} target="_blank" rel="noreferrer">Download APK</a>
        </div>
      </div>

      <div className="card set-card row-between">
        <div><h3>Session</h3><small>Signed in as @{me?.username}</small></div>
        <button type="button" className="btn small danger" onClick={logout}>Log out</button>
      </div>
    </section>
  );
}

export default function App(){
  const [token,setToken]=useState(localStorage.getItem('cg_token'));
  const [me,setMe]=useState(null);
  const [view,setView]=useState({v:'home'});
  const [creating,setCreating]=useState(false);
  const [creatingStory,setCreatingStory]=useState(false);
  const [storyModal,setStoryModal]=useState(null);
  const [modal,setModal]=useState(null);
  const [upgradeReq,setUpgradeReq]=useState(null);
  const [unread,setUnread]=useState(0);
  const [toast,setToast]=useState('');
  const [tick,setTick]=useState(0);
  const [config,setConfig]=useState({proPrice:49,paymentLink:'',extraLogos:[],stickers:[]});
  const isAdminRoute=window.location.pathname==='/admin';

  useEffect(()=>{
    api('/config').then(setConfig).catch(()=>{});
  },[tick]);

  if(isAdminRoute)return(<><AdminPortal flash={m=>{setToast(m);setTimeout(()=>setToast(''),2400);}}/>{toast&&<div className="toast" role="status">{toast}</div>}</>);

  const flash=m=>{setToast(m);setTimeout(()=>setToast(''),2400);};
  const logout=()=>{localStorage.removeItem('cg_token');setToken(null);setMe(null);document.documentElement.removeAttribute('data-theme');};
  const onAuth=d=>{localStorage.setItem('cg_token',d.token);setToken(d.token);setMe(d.user);};

  useEffect(()=>{
    const mode=me?.settings?.theme||localStorage.getItem('cg_theme')||'dark';
    const glow=me?.settings?.glow||localStorage.getItem('cg_glow')||'default';
    document.documentElement.setAttribute('data-mode',FREE_MODES.some(m=>m.id===mode)?mode:'dark');
    document.documentElement.setAttribute('data-glow',GLOW_MODES.some(m=>m.id===glow)?glow:'default');
  },[me?.settings?.theme,me?.settings?.glow]);

  const setBaseMode=async mode=>{
    if(!me)return;
    const next={...(me.settings||{}),theme:mode};
    localStorage.setItem('cg_theme',mode);
    try{setMe(await api('/me','PUT',{settings:next},token));}
    catch(x){flash(x.message);}
  };

  const setGlowMode=async id=>{
    if(!me)return;
    if(!me.pro){setUpgradeReq({glow:id});return;}
    const nextGlow=me.settings?.glow===id?'default':id;
    const next={...(me.settings||{}),glow:nextGlow};
    localStorage.setItem('cg_glow',nextGlow);
    try{setMe(await api('/me','PUT',{settings:next},token));}
    catch(x){flash(x.message);}
  };

  useEffect(()=>{
    if(token&&!me)api('/me','GET',null,token).then(setMe).catch(x=>x.status===401&&logout());
  },[token]);

  useEffect(()=>{
    if(token)api('/notifications','GET',null,token).then(d=>setUnread(d.unread)).catch(()=>{});
  },[token,tick,view.v]);

  const openUser=u=>{setModal(null);setView({v:'profile',u});};
  const openPost=async(id,after)=>{
    try{
      const all=await api('/posts','GET',null,token);
      const p=all.find(x=>x.id===id);
      if(p)setModal({p,after});
    }catch(x){flash(x.message);}
  };

  if(!token)return <Auth onAuth={onAuth}/>;
  const isStaff=['teacher','principal'].includes(me?.role);
  const nav=[
    ['home','home','Home'],
    ['reels','reels','Reels'],
    ['search','search','Explore'],
    ['notifs','bell','Activity',unread],
    ...(isStaff?[['admin','shield',me?.role==='principal'?'Principal':'Faculty']]:[])
  ];

  return(
    <div className="shell">
      <aside className="side">
        <Logo logoId={me?.settings?.logo||'default'} extraLogos={config.extraLogos}/>
        {nav.map(([k,i,l,badge])=>(
          <button key={k} className={'nav'+(view.v===k?' on':'')} onClick={()=>setView({v:k})}>
            <Icon n={i}/><span>{l}</span>
            {badge>0&&<span className="badge-dot">{badge}</span>}
          </button>
        ))}
        <button className="nav" onClick={()=>setCreating(true)}><Icon n="plus"/><span>Create</span></button>
        <button className={'nav'+(view.v==='profile'&&view.u===me?.username?' on':'')} onClick={()=>me&&setView({v:'profile',u:me.username})}>
          <Icon n="user"/><span>Profile</span>
        </button>
        <button className={'nav'+(view.v==='settings'?' on':'')} onClick={()=>setView({v:'settings'})}>
          <Icon n="settings"/><span>Settings</span>
        </button>
        <span className="grow"/>
        <div className="side-foot">
          <div className="side-actions">
            <button className="link" onClick={logout}>Log out</button>
            {me&&(
              <div className="glow-dots" aria-label="Appearance modes">
                <button type="button" className="ic" aria-label="Toggle Light or Dark mode" title="Toggle Light / Dark mode"
                  onClick={()=>setBaseMode(me.settings?.theme==='light'?'dark':'light')}>
                  <Icon n={me.settings?.theme==='light'?'moon':'sun'} s={17}/>
                </button>
                {GLOW_MODES.map(m=>(
                  <button key={m.id} type="button" className={'glow-dot'+((me.settings?.glow||'default')===m.id?' on':'')}
                    style={{background:m.dot,boxShadow:`0 0 10px ${m.dot}`}} title={me.pro?m.name:`${m.name} (Pro)`} aria-label={m.name} onClick={()=>setGlowMode(m.id)}/>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>

      <main className="main" key={tick}>
        {view.v==='home'&&<Feed token={token} me={me} flash={flash} openUser={openUser} openPost={openPost} onAddStory={()=>setCreatingStory(true)} onOpenStory={(s,after)=>setStoryModal({s,after})}/>}
        {view.v==='reels'&&<Feed type="reel" token={token} me={me} flash={flash} openUser={openUser} openPost={openPost}/>}
        {view.v==='search'&&<Search token={token} openUser={openUser}/>}
        {view.v==='notifs'&&<Notifications token={token} openUser={openUser} openPost={openPost} onRead={()=>setUnread(0)}/>}
        {view.v==='admin'&&isStaff&&<CampusAdmin me={me} token={token} openUser={openUser} flash={flash}/>}
        {view.v==='profile'&&<Profile username={view.u} token={token} flash={flash} openPost={openPost} onOpenSettings={()=>setView({v:'settings'})}/>}
        {view.v==='settings'&&me&&<Settings me={me} token={token} onMe={setMe} flash={flash} logout={logout} onUpgrade={req=>setUpgradeReq(req)} config={config}/>}
      </main>

      <UpgradeModal open={!!upgradeReq} pendingUpgrade={upgradeReq} token={token} flash={flash} config={config} onClose={()=>setUpgradeReq(null)} onUpgraded={setMe}/>

      <CreateModal open={creating} me={me} token={token} flash={flash} stickers={config.stickers} onClose={()=>setCreating(false)} onDone={()=>{setCreating(false);setTick(t=>t+1);}}/>
      <CreateStoryModal open={creatingStory} token={token} flash={flash} onClose={()=>setCreatingStory(false)} onDone={()=>setTick(t=>t+1)}/>
      <StoryViewerModal story={storyModal?.s} token={token} flash={flash} onClose={()=>setStoryModal(null)} onDeleted={()=>storyModal?.after?.()}/>

      <Modal open={!!modal} onClose={()=>setModal(null)} labelledBy="post-modal-title">
        {modal&&(
          <div className="modal-post">
            <PostCard p={modal.p} token={token} flash={flash} openUser={openUser}
              onDeleted={()=>{setModal(null);modal.after?.();setTick(t=>t+1);}}
              refresh={async()=>{
                const all=await api('/posts','GET',null,token);
                const p=all.find(x=>x.id===modal.p.id);
                p?setModal({...modal,p}):setModal(null);
                modal.after?.();
              }}/>
          </div>
        )}
      </Modal>

      {toast&&<div className="toast" role="status">{toast}</div>}
    </div>
  );
}
