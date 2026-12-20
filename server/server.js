require('dotenv').config();
const express=require('express'),mongoose=require('mongoose'),bcrypt=require('bcryptjs'),jwt=require('jsonwebtoken'),cors=require('cors'),multer=require('multer'),path=require('path'),fs=require('fs');
const app=express();
app.disable('x-powered-by');
app.set('trust proxy',1);

const ALLOWED_ORIGINS=new Set([
  'https://campusgram-production.up.railway.app',
  'https://localhost',
  'capacitor://localhost',
  'http://localhost:5173',
  'http://localhost:5000'
]);
app.use(cors({
  origin:(origin,cb)=>cb(null,!origin||ALLOWED_ORIGINS.has(origin)),
  methods:['GET','POST','PUT','DELETE'],
  allowedHeaders:['Content-Type','Authorization']
}));

app.use((req,res,next)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection','0');
  if(req.secure||req.headers['x-forwarded-proto']==='https'){
    res.setHeader('Strict-Transport-Security','max-age=31536000; includeSubDomains');
  }
  next();
});

app.use(express.json({limit:'100kb'}));

const sanitize=v=>{
  if(Array.isArray(v))return v.map(sanitize);
  if(v&&typeof v==='object'){
    const out={};
    for(const [k,val] of Object.entries(v)){
      if(!k.startsWith('$')&&!k.includes('.'))out[k]=sanitize(val);
    }
    return out;
  }
  return v;
};
app.use((req,res,next)=>{
  if(req.body&&typeof req.body==='object')req.body=sanitize(req.body);
  if(req.query&&typeof req.query==='object')req.query=sanitize(req.query);
  next();
});

const rateLimit=(max,windowMs,msg)=>{
  const hits=new Map();
  setInterval(()=>{const now=Date.now();for(const [k,v] of hits)if(v.reset<now)hits.delete(k);},windowMs).unref();
  return(req,res,next)=>{
    const ip=req.ip||'unknown',now=Date.now();
    let rec=hits.get(ip);
    if(!rec||rec.reset<now){rec={count:0,reset:now+windowMs};hits.set(ip,rec);}
    if(++rec.count>max)return res.status(429).json({error:msg||'Too many requests, try again later'});
    next();
  };
};
app.use('/api',rateLimit(200,60*1000,'Too many requests. Please slow down.'));
const authLimit=rateLimit(15,15*60*1000,'Too many attempts. Please wait 15 minutes.');

const uploadsDir=path.join(__dirname,'uploads');
fs.mkdirSync(uploadsDir,{recursive:true});
app.use('/uploads',express.static(uploadsDir,{setHeaders:res=>res.setHeader('X-Content-Type-Options','nosniff')}));
const upload=multer({
  storage:multer.diskStorage({destination:uploadsDir,filename:(r,f,cb)=>cb(null,Date.now()+'-'+Math.round(Math.random()*1e6)+path.extname(f.originalname).toLowerCase())}),
  limits:{fileSize:25*1024*1024},
  fileFilter:(r,f,cb)=>cb(null,/^(image|video)\//.test(f.mimetype)&&/\.(jpe?g|png|gif|webp|mp4|webm|mov)$/i.test(f.originalname))
});
const SECRET=process.env.JWT_SECRET||'dev-secret';
const ADMIN_KEY=process.env.ADMIN_KEY||'quadra-admin-2026';
const CATEGORIES=['General','Art & Design','Photography','Music','Tech','Memes','Lifestyle'];

const SiteConfig=mongoose.model('SiteConfig',new mongoose.Schema({
  key:{type:String,unique:true,default:'main'},
  proPrice:{type:Number,default:49},
  paymentLink:{type:String,default:''},
  googleClientId:{type:String,default:''},
  extraLogos:[{id:String,name:String,image:String,free:{type:Boolean,default:false}}],
  stickers:[{id:String,name:String,image:String}]
}));
const getConfig=async()=>{
  let cfg=await SiteConfig.findOne({key:'main'});
  if(!cfg)cfg=await SiteConfig.create({key:'main'});
  return cfg;
};

const User=mongoose.model('User',new mongoose.Schema({
  email:{type:String,unique:true},
  username:{type:String,unique:true},
  name:String,
  hash:String,
  college:String,
  bio:{type:String,default:''},
  location:{type:String,default:''},
  avatar:String,
  department:{type:String,default:''},
  year:{type:String,default:''},
  role:{type:String,enum:['student','teacher','principal'],default:'student'},
  pro:{type:Boolean,default:false},
  interests:{type:[String],default:[]},
  followers:[String],
  following:[String],
  favorites:[String],
  savedPosts:[{type:mongoose.Schema.Types.ObjectId,ref:'Post'}],
  settings:{
    theme:{type:String,default:'dark'},
    glow:{type:String,default:'default'},
    logo:{type:String,default:'default'},
    defaultFeed:{type:String,default:'all'},
    showAcademic:{type:Boolean,default:true},
    mutedReels:{type:Boolean,default:true}
  }
}));

const Post=mongoose.model('Post',new mongoose.Schema({
  college:String,
  author:{type:mongoose.Schema.Types.ObjectId,ref:'User'},
  type:String,
  category:{type:String,default:'General'},
  isAnnouncement:{type:Boolean,default:false},
  pinned:{type:Boolean,default:false},
  media:String,
  caption:{type:String,default:''},
  location:{type:String,default:''},
  taggedUser:{type:String,default:''},
  views:[String],
  poll:{
    question:String,
    options:[{text:String,votes:[String]}]
  },
  likes:[String],
  comments:[{username:String,text:String,at:{type:Date,default:Date.now}}]
},{timestamps:true}));

const Story=mongoose.model('Story',new mongoose.Schema({
  college:String,
  author:{type:mongoose.Schema.Types.ObjectId,ref:'User'},
  media:String,
  caption:{type:String,default:''},
  views:[String],
  createdAt:{type:Date,default:Date.now,expires:86400}
}));

const Notification=mongoose.model('Notification',new mongoose.Schema({
  college:String,
  recipient:{type:mongoose.Schema.Types.ObjectId,ref:'User'},
  actor:{type:mongoose.Schema.Types.ObjectId,ref:'User'},
  type:String,
  post:{type:mongoose.Schema.Types.ObjectId,ref:'Post'},
  text:{type:String,default:''},
  read:{type:Boolean,default:false},
  createdAt:{type:Date,default:Date.now,expires:2592000}
}));

const err=(res,c,m)=>res.status(c).json({error:m});
const a=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(e=>err(res,e.code===11000?400:500,e.code===11000?'That username or email is already taken':'Something went wrong'));
const auth=async(req,res,next)=>{
  try{const {id}=jwt.verify((req.headers.authorization||'').split(' ')[1],SECRET);req.user=await User.findById(id);if(!req.user)throw 0;next();}
  catch{err(res,401,'Please log in again');}
};
const adminAuth=async(req,res,next)=>{
  const key=req.headers['x-admin-key'];
  if(key&&key===ADMIN_KEY)return next();
  try{
    const {id}=jwt.verify((req.headers.authorization||'').split(' ')[1],SECRET);
    const u=await User.findById(id);
    if(u&&u.role==='principal'){req.user=u;return next();}
  }catch{}
  err(res,403,'Invalid admin key');
};
const url=f=>f?'/uploads/'+f:null;
const shape=(p,u)=>{
  const uid=String(u._id);
  const saved=(u.savedPosts||[]).some(id=>String(id)===String(p._id));
  const poll=p.poll&&p.poll.question?{
    question:p.poll.question,
    totalVotes:p.poll.options.reduce((s,o)=>s+o.votes.length,0),
    votedIndex:p.poll.options.findIndex(o=>o.votes.includes(uid)),
    options:p.poll.options.map(o=>({text:o.text,votes:o.votes.length}))
  }:null;
  return{
    id:p._id,type:p.type,category:p.category||'General',isAnnouncement:!!p.isAnnouncement,pinned:!!p.pinned,
    media:url(p.media),caption:p.caption,location:p.location||'',taggedUser:p.taggedUser||'',poll,
    views:(p.views||[]).length,
    likes:p.likes.length,liked:p.likes.includes(uid),saved,
    isFavAuthor:(u.favorites||[]).includes(String(p.author._id)),
    mine:String(p.author._id)===uid,
    canModerate:String(p.author._id)===uid||u.role==='principal'||(u.role==='teacher'&&p.author.role==='student'),
    canPin:u.role==='principal'||u.role==='teacher',
    createdAt:p.createdAt,
    author:{username:p.author.username,name:p.author.name,avatar:url(p.author.avatar),department:p.author.department,year:p.author.year,role:p.author.role||'student'},
    comments:p.comments.map(c=>({username:c.username,text:c.text,at:c.at}))
  };
};
const getPost=id=>Post.findById(id).populate('author','username name avatar department year role');
const sign=u=>jwt.sign({id:u._id},SECRET,{expiresIn:'30d'});
const MASCOT_LOGOS=['tom','jerry','doraemon','nobita','shizuka','dekisugi','gian','suneo'];
const ALL_LOGOS=['default',...MASCOT_LOGOS,'radium','cyan','violet','amber','rose'];
const meView=u=>({
  username:u.username,name:u.name,avatar:url(u.avatar),role:u.role||'student',pro:!!u.pro,
  bio:u.bio||'',location:u.location||'',department:u.department||'',year:u.year||'',interests:u.interests||[],
  settings:{
    theme:['light','dark'].includes(u.settings?.theme)?u.settings.theme:'dark',
    glow:['default','radium','cyan','violet','amber','rose'].includes(u.settings?.glow)?u.settings.glow:'default',
    logo:u.settings?.logo||'default',
    defaultFeed:u.settings?.defaultFeed||'all',
    showAcademic:u.settings?.showAcademic!==false,
    mutedReels:u.settings?.mutedReels!==false
  }
});
const notify=async(college,recipient,actor,type,post=null,text='')=>{
  if(String(recipient)===String(actor))return;
  await Notification.create({college,recipient,actor,type,post,text:text.slice(0,80)});
};
const notifyFollowers=async(user,type,post=null,text='')=>{
  const followers=(user.followers||[]).filter(id=>String(id)!==String(user._id));
  if(!followers.length)return;
  await Notification.insertMany(followers.map(recipient=>({
    college:user.college,recipient,actor:user._id,type,post,text:String(text||'').slice(0,80)
  })));
};

const cleanupUploads=async()=>{
  try{
    const [users,posts,stories,cfg]=await Promise.all([
      User.find({avatar:{$ne:null}},'avatar'),
      Post.find({media:{$ne:null}},'media'),
      Story.find({media:{$ne:null}},'media'),
      SiteConfig.findOne({key:'main'})
    ]);
    const extraFiles=[...(cfg?.extraLogos||[]).map(l=>l.image),...(cfg?.stickers||[]).map(s=>s.image)]
      .filter(x=>x&&x.startsWith('/uploads/')).map(x=>x.replace('/uploads/',''));
    const keep=new Set([
      ...users.map(u=>u.avatar),
      ...posts.map(p=>p.media),
      ...stories.map(s=>s.media),
      ...extraFiles
    ].filter(Boolean));
    const files=fs.readdirSync(uploadsDir);
    const cutoff=Date.now()-5*60*1000;
    let removed=0;
    for(const f of files){
      if(!keep.has(f)){
        const full=path.join(uploadsDir,f);
        const st=fs.statSync(full);
        if(st.mtimeMs<cutoff){fs.unlinkSync(full);removed++;}
      }
    }
    return removed;
  }catch{return 0;}
};

const getStorageStats=()=>{
  try{
    const files=fs.readdirSync(uploadsDir);
    const bytes=files.reduce((s,f)=>s+fs.statSync(path.join(uploadsDir,f)).size,0);
    return{fileCount:files.length,storageMB:Number((bytes/(1024*1024)).toFixed(2))};
  }catch{return{fileCount:0,storageMB:0};}
};

app.post('/api/auth/register',authLimit,a(async(req,res)=>{
  const {password='',name=''}=req.body,email=(req.body.email||'').trim().toLowerCase(),username=(req.body.username||'').trim().toLowerCase();
  if(!/^\S+@\S+\.\S+$/.test(email))return err(res,400,'Enter a valid email');
  if(!/^[a-z0-9_.]{3,20}$/.test(username))return err(res,400,'Username: 3 to 20 letters, numbers, dots or underscores');
  if(password.length<6||password.length>100)return err(res,400,'Password must be 6 to 100 characters');
  const u=await User.create({
    email,username,college:'global',name:name.trim()||username,role:'student',
    hash:await bcrypt.hash(password,10)
  });
  res.json({token:sign(u),user:meView(u)});
}));

app.post('/api/auth/login',authLimit,a(async(req,res)=>{
  const u=await User.findOne({email:(req.body.email||'').trim().toLowerCase()});
  if(!u||!(await bcrypt.compare(req.body.password||'',u.hash)))return err(res,400,'Wrong email or password');
  res.json({token:sign(u),user:meView(u)});
}));

app.post('/api/auth/google',authLimit,a(async(req,res)=>{
  const credential=String(req.body.credential||'').trim();
  if(!credential)return err(res,400,'Missing Google credential');
  const cfg=await getConfig();
  const clientId=cfg.googleClientId||process.env.GOOGLE_CLIENT_ID||'';
  const r=await fetch('https://oauth2.googleapis.com/tokeninfo?id_token='+encodeURIComponent(credential));
  if(!r.ok)return err(res,401,'Invalid Google token');
  const info=await r.json();
  if(info.email_verified!=='true'||!info.email)return err(res,401,'Google email not verified');
  if(clientId&&info.aud!==clientId)return err(res,401,'Google token audience mismatch');
  const email=info.email.trim().toLowerCase();
  let u=await User.findOne({email});
  if(!u){
    const base=(email.split('@')[0]||'user').replace(/[^a-z0-9_.]/g,'').slice(0,15)||'user';
    let username=base;
    if(await User.exists({username}))username=base+Math.floor(100+Math.random()*900);
    u=await User.create({
      email,username,college:'global',name:(info.name||username).slice(0,40),
      role:'student',hash:await bcrypt.hash(Math.random().toString(36)+Date.now(),10)
    });
  }
  res.json({token:sign(u),user:meView(u)});
}));

app.get('/api/config',a(async(req,res)=>{
  const cfg=await getConfig();
  res.json({
    proPrice:cfg.proPrice??49,
    paymentLink:cfg.paymentLink||'',
    googleClientId:cfg.googleClientId||process.env.GOOGLE_CLIENT_ID||'',
    extraLogos:(cfg.extraLogos||[]).map(l=>({id:l.id,name:l.name,image:l.image,free:!!l.free})),
    stickers:(cfg.stickers||[]).map(s=>({id:s.id,name:s.name,image:s.image}))
  });
}));

app.get('/api/version',(req,res)=>res.json({
  version:'1.4.0',
  features:['Open for Everyone','Admin Panel & Custom Payment Link','Extra Logos & Stickers','Story/Reel Views & Fav Tags'],
  apkUrl:'/Quadra.apk'
}));

app.get('/api/me',auth,(req,res)=>res.json(meView(req.user)));

app.put('/api/me',auth,upload.single('avatar'),a(async(req,res)=>{
  const u=req.user;
  if(req.body.name!==undefined)u.name=req.body.name.trim().slice(0,40)||u.username;
  if(req.body.username!==undefined){
    const un=req.body.username.trim().toLowerCase();
    if(!/^[a-z0-9_.]{3,20}$/.test(un))return err(res,400,'Username: 3 to 20 letters, numbers, dots or underscores');
    u.username=un;
  }
  if(req.body.bio!==undefined)u.bio=req.body.bio.slice(0,150);
  if(req.body.location!==undefined)u.location=String(req.body.location||'').trim().slice(0,60);
  if(req.body.department!==undefined)u.department=req.body.department.trim().slice(0,50);
  if(req.body.year!==undefined)u.year=req.body.year.trim().slice(0,20);
  if(req.body.interests!==undefined){
    const list=Array.isArray(req.body.interests)?req.body.interests:String(req.body.interests).split(',');
    u.interests=list.map(s=>s.trim().slice(0,24)).filter(Boolean).slice(0,8);
  }
  if(req.body.settings!==undefined){
    let s=req.body.settings;
    if(typeof s==='string')try{s=JSON.parse(s);}catch{s={};}
    const RADIUM=['radium','cyan','violet','amber','rose'];
    const cfg=await getConfig();
    const extra=cfg.extraLogos.find(l=>l.id===s.logo);
    const logoLocked=(s.logo&&RADIUM.includes(s.logo))||(extra&&!extra.free);
    if((s.glow&&RADIUM.includes(s.glow)||logoLocked)&&!u.pro){
      return err(res,403,'Upgrade to Quadra Pro to unlock Radium Glow themes & logos');
    }
    const validLogo=ALL_LOGOS.includes(s.logo)||!!extra?s.logo:(u.settings?.logo||'default');
    u.settings={
      theme:['light','dark'].includes(s.theme)?s.theme:(u.settings?.theme||'dark'),
      glow:['default',...RADIUM].includes(s.glow)?s.glow:(u.settings?.glow||'default'),
      logo:validLogo,
      defaultFeed:['all','following'].includes(s.defaultFeed)?s.defaultFeed:(u.settings?.defaultFeed||'all'),
      showAcademic:typeof s.showAcademic==='boolean'?s.showAcademic:(u.settings?.showAcademic!==false),
      mutedReels:typeof s.mutedReels==='boolean'?s.mutedReels:(u.settings?.mutedReels!==false)
    };
  }
  if(req.file)u.avatar=req.file.filename;
  await u.save();
  res.json(meView(u));
}));

app.post('/api/me/upgrade',auth,a(async(req,res)=>{
  req.user.pro=true;
  const g=req.body.glow||req.body.theme;
  const l=req.body.logo;
  const next={...(req.user.settings||{})};
  if(g&&['radium','cyan','violet','amber','rose'].includes(g))next.glow=g;
  if(l&&['radium','cyan','violet','amber','rose'].includes(l))next.logo=l;
  req.user.settings=next;
  await req.user.save();
  res.json(meView(req.user));
}));

app.put('/api/me/password',auth,authLimit,a(async(req,res)=>{
  const {currentPassword='',newPassword=''}=req.body;
  if(!(await bcrypt.compare(currentPassword,req.user.hash)))return err(res,400,'Current password is incorrect');
  if(newPassword.length<6||newPassword.length>100)return err(res,400,'New password must be 6 to 100 characters');
  req.user.hash=await bcrypt.hash(newPassword,10);
  await req.user.save();
  res.json({ok:true});
}));

app.get('/api/posts',auth,a(async(req,res)=>{
  const q={};
  if(['photo','reel','poll'].includes(req.query.type))q.type=req.query.type;
  if(req.query.category==='Announcements')q.isAnnouncement=true;
  else if(req.query.category&&req.query.category!=='All')q.category=req.query.category;
  if(req.query.feed==='following'){
    const ids=[req.user._id,...(req.user.following||[])];
    q.author={$in:ids};
  }
  if(req.query.feed==='favorites'){
    q.author={$in:req.user.favorites||[]};
  }
  if(req.query.saved==='true'){
    q._id={$in:req.user.savedPosts||[]};
  }
  const posts=await Post.find(q).sort({pinned:-1,createdAt:-1}).limit(80).populate('author','username name avatar department year role');
  res.json(posts.map(p=>shape(p,req.user)));
}));

app.post('/api/posts',auth,upload.single('media'),a(async(req,res)=>{
  const isStaff=['teacher','principal'].includes(req.user.role);
  if(!isStaff){
    const since=new Date(Date.now()-86400*1000);
    const todayCount=await Post.countDocuments({author:req.user._id,createdAt:{$gte:since}});
    if(todayCount>=10){
      if(req.file)fs.unlink(path.join(uploadsDir,req.file.filename),()=>{});
      return err(res,429,'Daily limit reached (10 posts per 24h)');
    }
  }
  if(req.file&&req.file.mimetype.startsWith('image')&&req.file.size>10*1024*1024){
    fs.unlink(path.join(uploadsDir,req.file.filename),()=>{});
    return err(res,400,'Photos must be under 10 MB');
  }
  let poll=null;
  if(req.body.poll){
    try{
      const raw=typeof req.body.poll==='string'?JSON.parse(req.body.poll):req.body.poll;
      const opts=(raw.options||[]).map(o=>String(o).trim().slice(0,60)).filter(Boolean).slice(0,4);
      if(raw.question&&raw.question.trim()&&opts.length>=2){
        poll={question:raw.question.trim().slice(0,120),options:opts.map(text=>({text,votes:[]}))};
      }
    }catch{}
  }
  const isAnnouncement=isStaff&&(req.body.isAnnouncement==='true'||req.body.isAnnouncement===true);
  const pinned=isStaff&&(req.body.pinned==='true'||req.body.pinned===true);
  if(!req.file&&!poll&&!isAnnouncement)return err(res,400,'Choose a photo/video or create a poll');
  const category=CATEGORIES.includes(req.body.category)?req.body.category:'General';
  const type=req.file?(req.file.mimetype.startsWith('video')?'reel':'photo'):(poll?'poll':'notice');
  const taggedUser=(req.body.taggedUser||'').trim().replace(/^@/,'').toLowerCase().slice(0,20);
  const location=String(req.body.location||'').trim().slice(0,60);
  const p=await Post.create({
    college:req.user.college,author:req.user._id,type,category,isAnnouncement,pinned,
    media:req.file?req.file.filename:null,
    caption:(req.body.caption||'').slice(0,300),
    location,
    taggedUser,
    poll
  });
  await notifyFollowers(req.user,type==='reel'?'reel':'post',p._id,p.caption);
  res.json(shape(await getPost(p._id),req.user));
}));

const own=async(req,res)=>{
  if(!mongoose.isValidObjectId(req.params.id)){err(res,400,'Invalid post ID');return null;}
  const p=await getPost(req.params.id);
  if(!p){err(res,404,'Post not found');return null;}
  return p;
};

app.post('/api/posts/:id/view',auth,a(async(req,res)=>{
  const p=await own(req,res);if(!p)return;
  const uid=String(req.user._id);
  if(!(p.views||[]).includes(uid)){p.views=[...(p.views||[]),uid];await p.save();}
  res.json({views:p.views.length});
}));

app.post('/api/posts/:id/like',auth,a(async(req,res)=>{
  const p=await own(req,res);if(!p)return;const id=String(req.user._id);
  const adding=!p.likes.includes(id);
  p.likes=adding?[...p.likes,id]:p.likes.filter(x=>x!==id);
  await p.save();
  if(adding)await notify(req.user.college,p.author._id,req.user._id,'like',p._id);
  res.json(shape(p,req.user));
}));

app.post('/api/posts/:id/save',auth,a(async(req,res)=>{
  const p=await own(req,res);if(!p)return;
  const pid=String(p._id);
  const saved=(req.user.savedPosts||[]).some(x=>String(x)===pid);
  req.user.savedPosts=saved?req.user.savedPosts.filter(x=>String(x)!==pid):[...(req.user.savedPosts||[]),p._id];
  await req.user.save();
  res.json(shape(p,req.user));
}));

app.post('/api/posts/:id/vote',auth,a(async(req,res)=>{
  const p=await own(req,res);if(!p||!p.poll?.options?.length)return err(res,400,'No poll on this post');
  const idx=Number(req.body.optionIndex);
  if(!Number.isInteger(idx)||idx<0||idx>=p.poll.options.length)return err(res,400,'Invalid poll option');
  const uid=String(req.user._id);
  p.poll.options.forEach(o=>{o.votes=o.votes.filter(v=>v!==uid);});
  p.poll.options[idx].votes.push(uid);
  await p.save();
  res.json(shape(p,req.user));
}));

app.post('/api/posts/:id/comments',auth,a(async(req,res)=>{
  const p=await own(req,res);if(!p)return;const text=(req.body.text||'').trim();
  if(!text||text.length>200)return err(res,400,'Comments must be 1 to 200 characters');
  p.comments.push({username:req.user.username,text});await p.save();
  await notify(req.user.college,p.author._id,req.user._id,'comment',p._id,text);
  res.json(shape(p,req.user));
}));

app.post('/api/posts/:id/pin',auth,a(async(req,res)=>{
  if(!['teacher','principal'].includes(req.user.role))return err(res,403,'Only teachers and the principal can pin posts');
  const p=await own(req,res);if(!p)return;
  p.pinned=!p.pinned;
  await p.save();
  res.json(shape(p,req.user));
}));

app.delete('/api/posts/:id',auth,a(async(req,res)=>{
  const p=await own(req,res);if(!p)return;
  const isOwner=String(p.author._id)===String(req.user._id);
  const canMod=req.user.role==='principal'||(req.user.role==='teacher'&&p.author.role==='student');
  if(!isOwner&&!canMod)return err(res,403,'You can only delete your own posts');
  if(p.media)fs.unlink(path.join(uploadsDir,p.media),()=>{});
  await p.deleteOne();res.json({ok:true});
}));

// Stories (24h)
app.get('/api/stories',auth,a(async(req,res)=>{
  const since=new Date(Date.now()-86400*1000);
  const stories=await Story.find({createdAt:{$gte:since}}).sort({createdAt:-1}).populate('author','username name avatar role');
  const uid=String(req.user._id);
  res.json(stories.map(s=>({
    id:s._id,media:url(s.media),caption:s.caption,createdAt:s.createdAt,
    viewed:s.views.includes(uid),views:s.views.length,
    mine:String(s.author._id)===uid||['teacher','principal'].includes(req.user.role),
    author:{username:s.author.username,name:s.author.name,avatar:url(s.author.avatar),role:s.author.role||'student'}
  })));
}));

app.post('/api/stories',auth,upload.single('media'),a(async(req,res)=>{
  if(!req.file)return err(res,400,'Choose a photo or video for your story');
  const s=await Story.create({college:req.user.college,author:req.user._id,media:req.file.filename,caption:(req.body.caption||'').slice(0,120)});
  await notifyFollowers(req.user,'story',null,s.caption);
  res.json({id:s._id});
}));

app.post('/api/stories/:id/view',auth,a(async(req,res)=>{
  const s=await Story.findById(req.params.id);
  if(!s)return err(res,404,'Story not found');
  const uid=String(req.user._id);
  if(!s.views.includes(uid)){s.views.push(uid);await s.save();}
  res.json({ok:true});
}));

app.delete('/api/stories/:id',auth,a(async(req,res)=>{
  const s=await Story.findById(req.params.id);
  if(!s)return err(res,404,'Story not found');
  const isStaff=['teacher','principal'].includes(req.user.role);
  if(String(s.author)!==String(req.user._id)&&!isStaff)return err(res,403,'Cannot delete this story');
  if(s.media)fs.unlink(path.join(uploadsDir,s.media),()=>{});
  await s.deleteOne();res.json({ok:true});
}));

// Campus Staff / Principal Admin
app.get('/api/campus/admin',auth,a(async(req,res)=>{
  if(!['teacher','principal'].includes(req.user.role))return err(res,403,'Faculty or Principal access required');
  const members=await User.find({college:req.user.college}).sort({role:1,username:1});
  const totalPosts=await Post.countDocuments({college:req.user.college});
  const announcements=await Post.countDocuments({college:req.user.college,isAnnouncement:true});
  const {fileCount,storageMB}=getStorageStats();
  res.json({
    stats:{
      totalUsers:members.length,
      students:members.filter(m=>m.role==='student').length,
      teachers:members.filter(m=>m.role==='teacher').length,
      principals:members.filter(m=>m.role==='principal').length,
      totalPosts,
      announcements,
      fileCount,
      storageMB
    },
    members:members.map(meView)
  });
}));

app.post('/api/campus/cleanup',auth,a(async(req,res)=>{
  if(req.user.role!=='principal')return err(res,403,'Only the Principal can run storage cleanup');
  const days=Math.max(1,Number(req.body.days)||90);
  const cutoff=new Date(Date.now()-days*86400*1000);
  const oldPosts=await Post.find({college:req.user.college,pinned:false,isAnnouncement:false,createdAt:{$lt:cutoff}},'media');
  for(const p of oldPosts){if(p.media)fs.unlink(path.join(uploadsDir,p.media),()=>{});}
  const del=await Post.deleteMany({college:req.user.college,pinned:false,isAnnouncement:false,createdAt:{$lt:cutoff}});
  const orphansRemoved=await cleanupUploads();
  res.json({postsRemoved:del.deletedCount||0,filesRemoved:orphansRemoved});
}));

app.put('/api/campus/users/:username/role',auth,a(async(req,res)=>{
  if(req.user.role!=='principal')return err(res,403,'Only the Principal can change member roles');
  const {role}=req.body;
  if(!['student','teacher','principal'].includes(role))return err(res,400,'Invalid role');
  const target=await User.findOne({username:req.params.username.toLowerCase(),college:req.user.college});
  if(!target)return err(res,404,'Member not found');
  target.role=role;
  await target.save();
  res.json(meView(target));
}));

// Notifications
app.get('/api/notifications',auth,a(async(req,res)=>{
  const list=await Notification.find({recipient:req.user._id}).sort({createdAt:-1}).limit(40).populate('actor','username name avatar');
  res.json({
    unread:list.filter(n=>!n.read).length,
    items:list.map(n=>({
      id:n._id,type:n.type,text:n.text,read:n.read,createdAt:n.createdAt,postId:n.post,
      actor:n.actor?{username:n.actor.username,name:n.actor.name,avatar:url(n.actor.avatar)}:null
    }))
  });
}));

app.post('/api/notifications/read',auth,a(async(req,res)=>{
  await Notification.updateMany({recipient:req.user._id,read:false},{read:true});
  res.json({ok:true});
}));

// Users & Search (Global)
app.get('/api/users/:username',auth,a(async(req,res)=>{
  const u=await User.findOne({username:req.params.username.toLowerCase()});
  if(!u)return err(res,404,'User not found');
  const posts=await Post.find({author:u._id}).sort({pinned:-1,createdAt:-1}).populate('author','username name avatar department year role');
  const showAcad=u.settings?.showAcademic!==false||String(u._id)===String(req.user._id);
  res.json({
    user:{
      username:u.username,name:u.name,bio:u.bio,location:u.location||'',avatar:url(u.avatar),role:u.role||'student',
      department:showAcad?u.department:'',year:showAcad?u.year:'',interests:showAcad?(u.interests||[]):[],
      followers:u.followers.length,following:u.following.length,
      isMe:String(u._id)===String(req.user._id),
      isFollowing:u.followers.includes(String(req.user._id)),
      isFavorite:(req.user.favorites||[]).includes(String(u._id))
    },
    posts:posts.map(p=>shape(p,req.user))
  });
}));

app.post('/api/users/:username/follow',auth,a(async(req,res)=>{
  const t=await User.findOne({username:req.params.username.toLowerCase()});
  if(!t||String(t._id)===String(req.user._id))return err(res,400,'Cannot follow this account');
  const me=String(req.user._id),on=t.followers.includes(me);
  t.followers=on?t.followers.filter(x=>x!==me):[...t.followers,me];
  req.user.following=on?req.user.following.filter(x=>x!==String(t._id)):[...req.user.following,String(t._id)];
  await Promise.all([t.save(),req.user.save()]);
  if(!on)await notify(req.user.college,t._id,req.user._id,'follow');
  res.json({isFollowing:!on,followers:t.followers.length});
}));

app.post('/api/users/:username/favorite',auth,a(async(req,res)=>{
  const t=await User.findOne({username:req.params.username.toLowerCase()});
  if(!t||String(t._id)===String(req.user._id))return err(res,400,'Cannot favorite this account');
  const tid=String(t._id),favs=req.user.favorites||[],on=favs.includes(tid);
  req.user.favorites=on?favs.filter(x=>x!==tid):[...favs,tid];
  await req.user.save();
  res.json({isFavorite:!on});
}));

app.get('/api/search',auth,a(async(req,res)=>{
  const raw=(req.query.q||'').trim();
  if(!raw){
    const users=await User.find({_id:{$ne:req.user._id}}).sort({_id:-1}).limit(15);
    return res.json(users.map(meView));
  }
  const q=raw.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const users=await User.find({$or:[{username:new RegExp(q,'i')},{name:new RegExp(q,'i')},{department:new RegExp(q,'i')}]}).limit(20);
  res.json(users.map(meView));
}));

// Admin Panel API (accessible via /admin link)
app.get('/api/admin/overview',adminAuth,a(async(req,res)=>{
  const [cfg,users,posts]=await Promise.all([
    getConfig(),
    User.find().sort({_id:-1}).limit(100),
    Post.find().sort({createdAt:-1}).limit(30).populate('author','username name')
  ]);
  res.json({
    config:{proPrice:cfg.proPrice??49,paymentLink:cfg.paymentLink||'',googleClientId:cfg.googleClientId||process.env.GOOGLE_CLIENT_ID||'',extraLogos:cfg.extraLogos||[],stickers:cfg.stickers||[]},
    stats:{users:await User.countDocuments(),posts:await Post.countDocuments(),proUsers:await User.countDocuments({pro:true}),...getStorageStats()},
    users:users.map(meView),
    posts:posts.map(p=>({id:p._id,author:p.author?.username||'user',caption:p.caption,type:p.type,createdAt:p.createdAt}))
  });
}));

app.put('/api/admin/config',adminAuth,a(async(req,res)=>{
  const cfg=await getConfig();
  if(req.body.proPrice!==undefined){
    const price=Number(req.body.proPrice);
    if(Number.isFinite(price)&&price>=0&&price<=99999)cfg.proPrice=price;
  }
  if(req.body.paymentLink!==undefined){
    const link=String(req.body.paymentLink||'').trim().slice(0,400);
    if(!link||/^https?:\/\//i.test(link))cfg.paymentLink=link;
    else return err(res,400,'Payment link must start with http:// or https://');
  }
  if(req.body.googleClientId!==undefined){
    cfg.googleClientId=String(req.body.googleClientId||'').trim().slice(0,160);
  }
  await cfg.save();
  res.json({proPrice:cfg.proPrice,paymentLink:cfg.paymentLink,googleClientId:cfg.googleClientId});
}));

app.post('/api/admin/logos',adminAuth,upload.single('media'),a(async(req,res)=>{
  const name=String(req.body.name||'').trim().slice(0,30);
  const image=req.file?url(req.file.filename):String(req.body.imageUrl||'').trim();
  if(!name||!image)return err(res,400,'Provide a logo name and image');
  const cfg=await getConfig();
  const id='custom_'+Date.now();
  cfg.extraLogos.push({id,name,image,free:req.body.free==='true'||req.body.free===true});
  await cfg.save();
  res.json(cfg.extraLogos);
}));

app.delete('/api/admin/logos/:id',adminAuth,a(async(req,res)=>{
  const cfg=await getConfig();
  cfg.extraLogos=cfg.extraLogos.filter(l=>l.id!==req.params.id);
  await cfg.save();
  res.json(cfg.extraLogos);
}));

app.post('/api/admin/stickers',adminAuth,upload.single('media'),a(async(req,res)=>{
  const name=String(req.body.name||'').trim().slice(0,30)||'Sticker';
  const image=req.file?url(req.file.filename):String(req.body.imageUrl||'').trim();
  if(!image)return err(res,400,'Provide a sticker image');
  const cfg=await getConfig();
  cfg.stickers.push({id:'stk_'+Date.now(),name,image});
  await cfg.save();
  res.json(cfg.stickers);
}));

app.delete('/api/admin/stickers/:id',adminAuth,a(async(req,res)=>{
  const cfg=await getConfig();
  cfg.stickers=cfg.stickers.filter(s=>s.id!==req.params.id);
  await cfg.save();
  res.json(cfg.stickers);
}));

app.post('/api/admin/users/:username/pro',adminAuth,a(async(req,res)=>{
  const u=await User.findOne({username:req.params.username.toLowerCase()});
  if(!u)return err(res,404,'User not found');
  u.pro=!u.pro;
  await u.save();
  res.json(meView(u));
}));

app.delete('/api/admin/posts/:id',adminAuth,a(async(req,res)=>{
  if(!mongoose.isValidObjectId(req.params.id))return err(res,400,'Invalid ID');
  const p=await Post.findById(req.params.id);
  if(!p)return err(res,404,'Post not found');
  if(p.media)fs.unlink(path.join(uploadsDir,p.media),()=>{});
  await p.deleteOne();
  res.json({ok:true});
}));

const apkFile=path.join(__dirname,'Quadra.apk');
app.get('/Quadra.apk',(req,res)=>fs.existsSync(apkFile)?res.download(apkFile,'Quadra.apk'):res.status(404).send('APK not found'));

const distDir=path.join(__dirname,'../client/dist');
if(fs.existsSync(distDir)){
  app.use(express.static(distDir));
  app.get('*',(req,res,next)=>{
    if(req.path.startsWith('/api')||req.path.startsWith('/uploads'))return next();
    res.sendFile(path.join(distDir,'index.html'));
  });
}

mongoose.connect(process.env.MONGO_URI||'mongodb://127.0.0.1:27017/campusgram')
  .then(()=>{
    cleanupUploads();
    setInterval(cleanupUploads,30*60*1000);
    app.listen(process.env.PORT||5000,'0.0.0.0',()=>console.log('Quadra API running'));
  })
  .catch(e=>{console.error('MongoDB connection failed:',e.message);process.exit(1);});
