import React, { useEffect, useRef, useState } from "react";
import { Search, X, ArrowRight, ArrowUpRight } from "lucide-react";

/* ================= DATA ================= */
const CATEGORIES = ["Writing & Chat", "Image", "Video", "Code", "Voice & Audio"];

const TOOLS = [
  { id: "chatgpt", name: "ChatGPT", cat: "Writing & Chat", tag: "The general-purpose default.", desc: "A conversational model for drafting, explaining, planning and coding. Strong all-rounder with plugins, memory and voice mode.", features: ["Long-context conversation memory", "Custom GPTs for repeat workflows", "Voice + image input"], price: "Free · Plus $20/mo", url: "https://chat.openai.com" },
  { id: "claude", name: "Claude", cat: "Writing & Chat", tag: "The careful writer & coder.", desc: "Built by Anthropic for nuanced writing, careful reasoning and long-document work, with a strong focus on being genuinely useful and safe.", features: ["Very long context windows", "Artifacts for live documents & code", "Strong at careful, structured writing"], price: "Free · Pro $20/mo", url: "https://claude.ai" },
  { id: "jasper", name: "Jasper", cat: "Writing & Chat", tag: "On-brand marketing copy at scale.", desc: "A writing assistant tuned for marketing teams — brand voice, campaign copy and content calendars in one workspace.", features: ["Brand voice memory", "Team workflows & approvals", "Templates for ads, emails, blogs"], price: "From $39/mo", url: "https://jasper.ai" },

  { id: "midjourney", name: "Midjourney", cat: "Image", tag: "The most painterly image model.", desc: "Text-to-image generation known for its distinct, art-directed aesthetic rather than photorealism-first output.", features: ["Strong stylisation & mood control", "Discord + web app", "Fast iteration with variations"], price: "From $10/mo", url: "https://midjourney.com" },
  { id: "dalle3", name: "DALL·E 3", cat: "Image", tag: "Prompt-literal image generation.", desc: "Follows detailed prompts closely, making it useful for precise compositions and text-in-image requests.", features: ["Tight prompt adherence", "Built into ChatGPT", "In-painting edits"], price: "Included with ChatGPT Plus", url: "https://openai.com/dall-e-3" },
  { id: "firefly", name: "Adobe Firefly", cat: "Image", tag: "Generative fill for real workflows.", desc: "Adobe's generative model, trained on licensed content, built directly into Photoshop and Illustrator.", features: ["Commercially safe training data", "Native Photoshop generative fill", "Vector recolour & style transfer"], price: "Free tier · Creative Cloud plans", url: "https://firefly.adobe.com" },

  { id: "runway", name: "Runway", cat: "Video", tag: "The filmmaker's toolkit.", desc: "A suite of generative video tools — text-to-video, motion brush and green-screen without a green screen.", features: ["Gen-3 text/image-to-video", "Motion brush control", "Automatic rotoscoping"], price: "From $12/mo", url: "https://runwayml.com" },
  { id: "pika", name: "Pika", cat: "Video", tag: "Fast, playful video clips.", desc: "A quick text/image-to-video generator aimed at short, expressive clips and social content.", features: ["Fast turnaround per clip", "Lip-sync & sound effects", "Simple prompt-based editing"], price: "Free tier · Paid plans", url: "https://pika.art" },
  { id: "sora", name: "Sora", cat: "Video", tag: "High-fidelity generated scenes.", desc: "OpenAI's text-to-video model, built for longer, more coherent generated scenes with realistic motion.", features: ["Extended clip lengths", "Strong scene coherence", "Remix & storyboard tools"], price: "Included with ChatGPT Plus/Pro", url: "https://openai.com/sora" },

  { id: "copilot", name: "GitHub Copilot", cat: "Code", tag: "The autocomplete every editor wants.", desc: "In-editor code suggestions and chat, trained across public code, wired directly into your IDE.", features: ["Inline multi-line suggestions", "Chat grounded in your repo", "Works in most major editors"], price: "From $10/mo", url: "https://github.com/features/copilot" },
  { id: "cursor", name: "Cursor", cat: "Code", tag: "An editor rebuilt around AI.", desc: "A VS Code fork designed around AI-assisted editing — multi-file edits, chat and codebase-aware answers.", features: ["Codebase-wide chat & edits", "Multi-file diff review", "Fast tab-completion"], price: "Free tier · Pro $20/mo", url: "https://cursor.sh" },
  { id: "claudecode", name: "Claude Code", cat: "Code", tag: "An agent that ships from the terminal.", desc: "A command-line agent that plans, writes, tests and commits code across a whole project, not just one file.", features: ["Full-repo task planning", "Runs & fixes tests itself", "Works from terminal, IDE or app"], price: "Usage-based via API/plan", url: "https://claude.com/claude-code" },

  { id: "elevenlabs", name: "ElevenLabs", cat: "Voice & Audio", tag: "Voices that don't sound synthetic.", desc: "Text-to-speech and voice cloning known for natural pacing, emotion and multilingual delivery.", features: ["Instant voice cloning", "30+ languages", "Studio for long-form narration"], price: "Free tier · From $5/mo", url: "https://elevenlabs.io" },
  { id: "suno", name: "Suno", cat: "Voice & Audio", tag: "Full songs from a text prompt.", desc: "Generates complete songs — vocals, lyrics and instrumentation — from a short description or lyric sheet.", features: ["Full song generation", "Custom lyric input", "Style & genre steering"], price: "Free tier · Pro $10/mo", url: "https://suno.com" },
  { id: "udio", name: "Udio", cat: "Voice & Audio", tag: "Studio-quality generated music.", desc: "A music generation tool focused on production quality — good for backing tracks, jingles and demos.", features: ["High production-quality output", "Remix & extend generated tracks", "Genre-specific presets"], price: "Free tier · Paid plans", url: "https://udio.com" },
];

const LINKS = [
  { name: "Prompt Engineering Guide", desc: "A living reference for writing prompts that actually work, across models.", url: "https://www.promptingguide.ai" },
  { name: "There's An AI For That", desc: "A searchable directory of AI tools by task — good for the long tail.", url: "https://theresanaiforthat.com" },
  { name: "Hugging Face", desc: "Open models, datasets and demos — the researcher's side of AI.", url: "https://huggingface.co" },
  { name: "The Rundown AI", desc: "A daily newsletter that keeps up with the AI news cycle so you don't have to.", url: "https://www.therundown.ai" },
];

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const pad = (n) => String(n).padStart(2, "0");

/* ================= COMPONENT ================= */
export default function AIToolsHubGlass() {
  const rootRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [tool, setTool] = useState(null);
  const [query, setQuery] = useState("");

  const gateList = [
    { id: "gate-hero", label: "Home" },
    ...CATEGORIES.map((c) => ({ id: `gate-${slugify(c)}`, label: c })),
    { id: "gate-links", label: "Links" },
  ];

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const sections = root.querySelectorAll(".gate-section");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idx = Number(entry.target.dataset.idx);
          if (entry.isIntersecting) {
            entry.target.classList.add("gate-open");
            setActiveIdx(idx);
            const deck = entry.target.querySelector(".deck");
            if (deck) setTimeout(() => deck.classList.add("fanned"), 550);
          }
        });
      },
      { root, threshold: 0.5 }
    );
    sections.forEach((s) => observer.observe(s));
    const onScroll = () => setScrolled(root.scrollTop > 40);
    root.addEventListener("scroll", onScroll);
    return () => {
      observer.disconnect();
      root.removeEventListener("scroll", onScroll);
    };
  }, []);

  const goto = (id) => {
    const root = rootRef.current;
    const el = root?.querySelector(`#${id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const matches = query.trim()
    ? TOOLS.filter(
        (t) =>
          t.name.toLowerCase().includes(query.toLowerCase()) ||
          t.cat.toLowerCase().includes(query.toLowerCase()) ||
          t.tag.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 6)
    : [];

  return (
    <div className="atg-wrap">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Quicksand:wght@400;500;600;700&display=swap');

        .atg-wrap{
          --bg-a:#171735;
          --bg-b:#1F1B45;
          --ink:#F6F4FF;
          --ink-dim:rgba(246,244,255,0.68);
          --glass:rgba(255,255,255,0.07);
          --glass-strong:rgba(255,255,255,0.13);
          --glass-border:rgba(255,255,255,0.22);
          --holo-1:#FF9AE3;
          --holo-2:#9B7BFF;
          --holo-3:#63D9FF;
          --holo-4:#7CFFC9;
          --holo: linear-gradient(120deg, var(--holo-1) 0%, var(--holo-2) 38%, var(--holo-3) 70%, var(--holo-4) 100%);
          font-family:'Quicksand', sans-serif;
          color:var(--ink);
          background: var(--bg-a);
          position:relative;
          height:100vh;
          width:100%;
          overflow:hidden;
        }
        .atg-wrap *{ box-sizing:border-box; }
        .atg-wrap a{ color:inherit; text-decoration:none; }
        .atg-display{ font-family:'Baloo 2', sans-serif; font-weight:700; }
        .atg-label{ font-family:'Quicksand', sans-serif; font-weight:600; letter-spacing:0.08em; text-transform:uppercase; }
        .atg-holo-text{
          background:var(--holo); -webkit-background-clip:text; background-clip:text; color:transparent;
        }

        /* aurora backdrop, fixed so it glows through every glass panel */
        .atg-aurora{ position:absolute; inset:0; z-index:0; overflow:hidden; }
        .atg-aurora span{ position:absolute; border-radius:50%; filter:blur(70px); opacity:0.55; animation:atgDrift 22s ease-in-out infinite alternate; }
        .atg-aurora .b1{ width:46vw; height:46vw; left:-10%; top:-10%; background:var(--holo-2); }
        .atg-aurora .b2{ width:40vw; height:40vw; right:-8%; top:10%; background:var(--holo-3); animation-delay:-6s; }
        .atg-aurora .b3{ width:42vw; height:42vw; left:20%; bottom:-18%; background:var(--holo-1); animation-delay:-12s; }
        .atg-aurora .b4{ width:34vw; height:34vw; right:15%; bottom:-10%; background:var(--holo-4); animation-delay:-18s; }
        @keyframes atgDrift{ 0%{ transform:translate(0,0) scale(1);} 100%{ transform:translate(4%,6%) scale(1.12);} }

        .atg-scroll{ position:relative; z-index:1; height:100%; overflow-y:scroll; scroll-snap-type:y mandatory; scroll-behavior:smooth; }
        .atg-scroll::-webkit-scrollbar{ display:none; }

        .gate-section{
          position:relative; height:100%; width:100%;
          scroll-snap-align:start; scroll-snap-stop:always;
          display:flex; align-items:center; justify-content:center;
          overflow:hidden;
        }

        /* ---------- NAV ---------- */
        .atg-nav{
          position:absolute; top:0; left:0; right:0; z-index:500;
          display:flex; align-items:center; justify-content:space-between;
          padding:20px 34px; transition:background .4s ease, padding .4s ease;
        }
        .atg-nav.scrolled{ background:rgba(23,23,53,0.55); backdrop-filter:blur(16px); padding:13px 34px; border-bottom:1px solid var(--glass-border); }
        .atg-logo{ display:flex; align-items:center; gap:9px; font-size:15px; }
        .atg-logo .dot{ width:9px; height:9px; border-radius:50%; background:var(--holo); }
        .atg-navlinks{ display:flex; gap:22px; list-style:none; }
        .atg-navlinks li a{ font-size:12px; opacity:0.8; cursor:pointer; padding:7px 4px; }
        .atg-navlinks li a:hover{ opacity:1; }
        .atg-navcta{
          font-size:12px; padding:9px 18px; border-radius:999px; cursor:pointer;
          background:var(--glass); border:1px solid var(--glass-border); backdrop-filter:blur(10px);
          transition:background .25s ease, transform .2s ease;
        }
        .atg-navcta:hover{ background:var(--glass-strong); transform:translateY(-1px); }

        /* ---------- SIDE DOTS ---------- */
        .atg-side{ position:absolute; right:24px; top:50%; transform:translateY(-50%); z-index:500; display:flex; flex-direction:column; gap:16px; align-items:center; }
        .atg-side-item{ width:10px; height:10px; border-radius:50%; background:rgba(255,255,255,0.2); cursor:pointer; transition:all .3s ease; position:relative; }
        .atg-side-item.active{ background:var(--holo-2); box-shadow:0 0 0 4px rgba(155,123,255,0.25); transform:scale(1.3); }
        .atg-side-tip{
          position:absolute; right:20px; top:50%; transform:translateY(-50%); font-size:11px; white-space:nowrap;
          background:var(--glass-strong); border:1px solid var(--glass-border); backdrop-filter:blur(10px);
          padding:5px 10px; border-radius:8px; opacity:0; pointer-events:none; transition:opacity .2s ease;
        }
        .atg-side-item:hover .atg-side-tip{ opacity:1; }

        /* ---------- HERO ---------- */
        .gate-hero{ flex-direction:column; text-align:center; }
        .atg-hero-eyebrow{
          display:inline-flex; align-items:center; gap:8px; font-size:12px; margin-bottom:24px; z-index:2;
          background:var(--glass); border:1px solid var(--glass-border); backdrop-filter:blur(12px);
          padding:8px 18px; border-radius:999px;
        }
        .atg-hero-eyebrow .sparkle{ width:6px; height:6px; border-radius:50%; background:var(--holo); }
        .gate-hero h1{ z-index:2; font-size:clamp(42px,7.5vw,96px); line-height:1.05; }
        .gate-hero .reveal{ display:inline-block; overflow:hidden; }
        .gate-hero .reveal span{ display:inline-block; transform:translateY(115%); animation:atgRise 1s cubic-bezier(.19,1,.22,1) forwards; }
        @keyframes atgRise{ to{ transform:translateY(0); } }
        .gate-hero p.sub{ z-index:2; margin:22px auto 0; max-width:460px; font-size:15.5px; line-height:1.7; color:var(--ink-dim); font-weight:500; }

        .atg-search{ z-index:3; margin:38px auto 0; width:min(540px,86vw); position:relative; }
        .atg-search input{
          width:100%; padding:18px 56px 18px 24px; border-radius:999px;
          border:1px solid var(--glass-border); background:var(--glass); backdrop-filter:blur(16px); color:var(--ink);
          font-family:'Quicksand',sans-serif; font-weight:500; font-size:15px; outline:none; transition:border-color .3s ease, background .3s ease;
        }
        .atg-search input::placeholder{ color:var(--ink-dim); }
        .atg-search input:focus{ border-color:rgba(155,123,255,0.6); background:var(--glass-strong); }
        .atg-search button{
          position:absolute; right:6px; top:6px; width:42px; height:calc(100% - 12px); border-radius:999px;
          background:var(--holo); color:#171735; border:none; cursor:pointer;
          display:flex; align-items:center; justify-content:center; transition:transform .25s ease;
        }
        .atg-search button:hover{ transform:scale(1.06); }
        .atg-suggest{
          position:absolute; left:0; right:0; top:calc(100% + 10px); z-index:6; text-align:left; overflow:hidden;
          background:rgba(30,27,60,0.85); backdrop-filter:blur(18px); border:1px solid var(--glass-border); border-radius:20px;
        }
        .atg-suggest-item{ padding:14px 20px; font-size:14px; cursor:pointer; display:flex; justify-content:space-between; border-bottom:1px solid var(--glass-border); }
        .atg-suggest-item:hover{ background:var(--glass); }
        .atg-suggest-item .c{ font-size:11px; opacity:0.55; }
        .atg-scrollcue{ z-index:2; margin-top:46px; font-size:11px; opacity:0.65; display:flex; flex-direction:column; align-items:center; gap:8px; }
        .atg-scrollcue .stick{ width:2px; height:30px; border-radius:2px; background:var(--holo); opacity:0.8; animation:atgPulse 1.8s ease-in-out infinite; }
        @keyframes atgPulse{ 0%,100%{ transform:scaleY(1); opacity:.5; } 50%{ transform:scaleY(.55); opacity:1; } }

        /* ---------- GLASS DOORS ---------- */
        .door{
          position:absolute; top:0; bottom:0; width:50%;
          background: var(--glass);
          backdrop-filter: blur(22px) saturate(140%);
          -webkit-backdrop-filter: blur(22px) saturate(140%);
          z-index:80; transition:transform 1.1s cubic-bezier(.76,0,.24,1);
          display:flex; align-items:center;
        }
        .door-left{ left:0; border-right:1px solid var(--glass-border); border-top-right-radius:50%; justify-content:flex-end; padding-right:30px; }
        .door-right{ right:0; border-left:1px solid var(--glass-border); border-top-left-radius:50%; justify-content:flex-start; padding-left:30px; }
        .door::before{
          content:''; position:absolute; inset:0; opacity:0.16; pointer-events:none;
          background:var(--holo);
          mask:linear-gradient(180deg, black, transparent 60%);
          -webkit-mask:linear-gradient(180deg, black, transparent 60%);
        }
        .door-num{ writing-mode:vertical-rl; font-size:12px; opacity:0.85; letter-spacing:0.1em; }
        .gate-section.gate-open .door-left{ transform:translateX(-100%); }
        .gate-section.gate-open .door-right{ transform:translateX(100%); }

        /* ---------- DEPTH RINGS ---------- */
        .atg-rings{ position:absolute; left:50%; top:44%; transform:translate(-50%,-50%); pointer-events:none; z-index:5; }
        .atg-rings .ring{
          position:absolute; left:50%; top:50%; border:1px solid var(--glass-border);
          border-radius:50%; transform:translate(-50%,-50%); opacity:0.3;
          transition:opacity 1s ease .3s, transform 1s ease .3s;
        }
        .gate-section.gate-open .atg-rings .ring{ opacity:0.12; transform:translate(-50%,-50%) scale(1.15); }

        /* ---------- CONTENT ---------- */
        .gate-content{
          position:relative; z-index:20; width:100%;
          opacity:0; transform:scale(.93) translateY(14px);
          transition:opacity 1s ease .5s, transform 1s cubic-bezier(.16,1,.3,1) .5s;
          display:flex; flex-direction:column; align-items:center;
        }
        .gate-section.gate-open .gate-content{ opacity:1; transform:scale(1) translateY(0); }

        .gate-header{ text-align:center; margin-bottom:38px; }
        .gate-header .num{ font-size:12px; opacity:0.7; }
        .gate-header h3{ font-size:clamp(28px,5vw,52px); margin-top:10px; }
        .gate-header .count{ font-size:12px; opacity:0.6; margin-top:10px; }

        .gate-idx-label{ position:absolute; bottom:24px; left:34px; z-index:60; font-size:11px; opacity:0.6; display:flex; gap:8px; align-items:center; }

        /* ---------- GLASS CARDS ---------- */
        .deck{ position:relative; height:360px; width:100%; display:flex; align-items:center; justify-content:center; }
        .card{
          position:absolute; width:224px; height:296px; border-radius:28px; padding:24px;
          background:var(--glass); backdrop-filter:blur(18px) saturate(140%); -webkit-backdrop-filter:blur(18px) saturate(140%);
          border:1px solid var(--glass-border);
          display:flex; flex-direction:column; justify-content:space-between;
          cursor:pointer; box-shadow:0 20px 46px rgba(10,8,30,0.35);
          transition:transform .9s cubic-bezier(.16,1,.3,1), box-shadow .35s ease, border-color .35s ease;
          transform-origin:bottom center;
          transform: translateX(var(--stack-x,0px)) rotate(var(--stack-r,0deg));
        }
        .card::before{
          content:''; position:absolute; top:0; left:16px; right:16px; height:3px; border-radius:3px; background:var(--holo); opacity:0.9;
        }
        .card:hover{ border-color:rgba(255,255,255,0.4); box-shadow:0 26px 56px rgba(10,8,30,0.5); z-index:60 !important; transform:translateX(var(--tx,0px)) translateY(calc(var(--ty,0px) - 6px)) rotate(var(--rot,0deg)) !important; }
        .deck.fanned .card{
          transform: translateX(var(--tx,0px)) translateY(var(--ty,0px)) rotate(var(--rot,0deg));
          transition-delay: var(--delay,0s);
        }
        .card .mono{
          width:40px; height:40px; border-radius:14px; display:flex; align-items:center; justify-content:center;
          font-size:17px; background:var(--holo); color:#171735; font-weight:700;
        }
        .card .cname{ font-size:21px; margin-top:16px; }
        .card .ctag{ font-size:12.5px; opacity:0.7; margin-top:8px; line-height:1.45; font-weight:500; }
        .card .cfoot{ display:flex; justify-content:space-between; font-size:10px; opacity:0.6; font-weight:600; }

        /* ---------- LINKS GATE ---------- */
        .atg-links-head{ width:min(1000px,88vw); display:flex; justify-content:space-between; align-items:flex-end; border-bottom:1px solid var(--glass-border); padding-bottom:18px; margin-bottom:32px; }
        .atg-links-head h2{ font-size:clamp(28px,5vw,46px); }
        .atg-links-grid{ width:min(1000px,88vw); display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:16px; }
        .atg-link-card{
          background:var(--glass); backdrop-filter:blur(16px); border:1px solid var(--glass-border); border-radius:22px;
          padding:24px 22px; transition:background .3s ease, transform .3s ease;
        }
        .atg-link-card:hover{ background:var(--glass-strong); transform:translateY(-4px); }
        .atg-link-num{ font-size:11px; opacity:0.7; }
        .atg-link-name{ font-size:19px; margin-top:12px; }
        .atg-link-desc{ font-size:12.5px; opacity:0.65; margin-top:8px; line-height:1.5; font-weight:500; }
        .atg-link-arrow{ margin-top:14px; font-size:12px; opacity:0.8; display:inline-flex; gap:5px; align-items:center; transition:transform .3s ease; }
        .atg-link-card:hover .atg-link-arrow{ transform:translateX(5px); }
        .atg-foot{ margin-top:34px; font-size:11px; opacity:0.4; }

        /* ---------- DRAWER ---------- */
        .atg-overlay{ position:fixed; inset:0; background:rgba(10,8,25,0.55); backdrop-filter:blur(4px); opacity:0; pointer-events:none; transition:opacity .4s ease; z-index:900; }
        .atg-overlay.open{ opacity:1; pointer-events:auto; }
        .atg-drawer{
          position:fixed; top:0; right:0; height:100%; width:min(460px,92vw);
          background:rgba(31,27,69,0.75); backdrop-filter:blur(24px) saturate(140%); border-left:1px solid var(--glass-border);
          color:var(--ink); transform:translateX(100%); transition:transform .5s cubic-bezier(.16,1,.3,1); z-index:901;
          padding:44px 36px; overflow-y:auto;
        }
        .atg-drawer.open{ transform:translateX(0); }
        .atg-drawer-close{
          position:absolute; top:26px; right:28px; width:38px; height:38px; border-radius:50%;
          border:1px solid var(--glass-border); background:var(--glass); color:var(--ink); cursor:pointer;
          display:flex; align-items:center; justify-content:center;
        }
        .atg-d-mono{ width:58px; height:58px; border-radius:20px; background:var(--holo); display:flex; align-items:center; justify-content:center; font-size:24px; color:#171735; font-weight:700; }
        .atg-drawer h2{ font-size:32px; margin-top:20px; }
        .atg-d-cat{ font-size:12px; opacity:0.65; margin-top:8px; }
        .atg-d-desc{ margin-top:18px; font-size:14.5px; line-height:1.7; color:var(--ink-dim); font-weight:500; }
        .atg-d-features{ margin-top:22px; list-style:none; padding:0; }
        .atg-d-features li{ padding:11px 0; border-bottom:1px solid var(--glass-border); font-size:13.5px; font-weight:500; }
        .atg-d-pill{ display:inline-block; margin-top:20px; font-size:11px; border:1px solid var(--glass-border); background:var(--glass); padding:7px 16px; border-radius:999px; }
        .atg-d-visit{
          display:inline-flex; align-items:center; gap:8px; margin-top:28px; padding:14px 26px; border-radius:999px;
          background:var(--holo); color:#171735; font-size:12.5px; font-weight:700;
          transition:transform .25s ease, box-shadow .25s ease;
        }
        .atg-d-visit:hover{ transform:translateX(3px); box-shadow:0 8px 24px rgba(155,123,255,0.35); }

        @media (max-width:820px){
          .atg-navlinks, .atg-side{ display:none; }
          .door{ display:none; }
          .gate-content{ opacity:1 !important; transform:none !important; }
          .deck{ height:auto; flex-direction:column; padding:16px 0; }
          .card{ position:relative !important; transform:none !important; margin-bottom:18px; width:100%; max-width:300px; }
        }
      `}</style>

      <div className="atg-aurora">
        <span className="b1" /><span className="b2" /><span className="b3" /><span className="b4" />
      </div>

      <nav className={`atg-nav ${scrolled ? "scrolled" : ""}`}>
        <div className="atg-logo atg-display"><span className="dot" />AI Tools Hub</div>
        <ul className="atg-navlinks">
          {CATEGORIES.map((c) => (
            <li key={c}><a onClick={() => goto(`gate-${slugify(c)}`)}>{c}</a></li>
          ))}
        </ul>
        <div className="atg-navcta" onClick={() => goto("gate-links")}>Useful Links</div>
      </nav>

      <div className="atg-side">
        {gateList.map((g, i) => (
          <div key={g.id} className={`atg-side-item ${activeIdx === i ? "active" : ""}`} onClick={() => goto(g.id)}>
            <span className="atg-side-tip">{g.label}</span>
          </div>
        ))}
      </div>

      <div className="atg-scroll" ref={rootRef}>
        {/* HERO */}
        <section className="gate-section gate-hero gate-open" data-idx={0} id="gate-hero">
          <div className="gate-content" style={{ opacity: 1, transform: "none" }}>
            <div className="atg-hero-eyebrow"><span className="sparkle" />Curated, not crowdsourced</div>
            <h1 className="atg-display">
              <div className="reveal"><span style={{ animationDelay: ".05s" }}>Every Tool.</span></div><br />
              <div className="reveal"><span className="atg-holo-text" style={{ animationDelay: ".2s" }}>One Shelf.</span></div>
            </h1>
            <p className="sub">A friendly, hand-picked shelf of AI tools worth your time. Scroll down — each category opens like its own little door.</p>
            <div className="atg-search">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search — “image generator”, “Claude”, “voice clone”…"
              />
              <button aria-label="Search"><Search size={16} /></button>
              {query.trim() && (
                <div className="atg-suggest">
                  {matches.length === 0 ? (
                    <div className="atg-suggest-item">No tools match “{query}” yet.</div>
                  ) : (
                    matches.map((t) => (
                      <div
                        key={t.id}
                        className="atg-suggest-item"
                        onClick={() => {
                          goto(`gate-${slugify(t.cat)}`);
                          setQuery("");
                          setTimeout(() => setTool(t), 700);
                        }}
                      >
                        <span>{t.name}</span>
                        <span className="c">{t.cat}</span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
            <div className="atg-scrollcue"><span>Scroll to open the first door</span><span className="stick" /></div>
          </div>
        </section>

        {/* CATEGORY DOORS */}
        {CATEGORIES.map((cat, ci) => {
          const toolsInCat = TOOLS.filter((t) => t.cat === cat);
          return (
            <section className="gate-section" data-idx={ci + 1} id={`gate-${slugify(cat)}`} key={cat}>
              <div className="door door-left"><span className="door-num">Door {pad(ci + 1)}</span></div>
              <div className="door door-right"><span className="door-num">{cat}</span></div>
              <div className="atg-rings">
                {[1, 2, 3].map((r) => (
                  <div key={r} className="ring" style={{ width: `${r * 140}px`, height: `${r * 140}px` }} />
                ))}
              </div>
              <div className="gate-content">
                <div className="gate-header">
                  <div className="num atg-label">Door {pad(ci + 1)} of 06</div>
                  <h3 className="atg-display">{cat}</h3>
                  <div className="count atg-label">{toolsInCat.length} tools inside</div>
                </div>
                <div className="deck">
                  {toolsInCat.map((t, i) => {
                    const spread = i - (toolsInCat.length - 1) / 2;
                    const tx = spread * 190;
                    const rot = spread * 9;
                    const ty = Math.abs(spread) * 12;
                    const delay = (i * 0.08).toFixed(2);
                    return (
                      <div
                        key={t.id}
                        className="card"
                        style={{
                          "--stack-x": `${spread * 6}px`,
                          "--stack-r": `${spread * 2}deg`,
                          "--tx": `${tx}px`,
                          "--ty": `${ty}px`,
                          "--rot": `${rot}deg`,
                          "--delay": `${delay}s`,
                          zIndex: 10 - Math.abs(i - (toolsInCat.length - 1) / 2),
                        }}
                        onClick={() => setTool(t)}
                      >
                        <div className="mono atg-display">{t.name[0]}</div>
                        <div>
                          <div className="cname atg-display">{t.name}</div>
                          <div className="ctag">{t.tag}</div>
                        </div>
                        <div className="cfoot atg-label"><span>{t.cat}</span><span>Open →</span></div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="gate-idx-label atg-label">{pad(ci + 2)} / 06 <span>↓ next door</span></div>
            </section>
          );
        })}

        {/* LINKS */}
        <section className="gate-section" data-idx={CATEGORIES.length + 1} id="gate-links">
          <div className="door door-left"><span className="door-num">Door 06</span></div>
          <div className="door door-right"><span className="door-num">Extras</span></div>
          <div className="gate-content">
            <div className="atg-links-head">
              <h2 className="atg-display">Beyond the Shelf</h2>
              <div className="atg-label" style={{ opacity: 0.6, fontSize: 11 }}>For going deeper</div>
            </div>
            <div className="atg-links-grid">
              {LINKS.map((l, i) => (
                <a className="atg-link-card" href={l.url} target="_blank" rel="noopener noreferrer" key={l.name}>
                  <div className="atg-link-num atg-label">{pad(i + 1)}</div>
                  <div className="atg-link-name atg-display">{l.name}</div>
                  <div className="atg-link-desc">{l.desc}</div>
                  <div className="atg-link-arrow atg-label">Visit site <ArrowUpRight size={12} /></div>
                </a>
              ))}
            </div>
            <div className="atg-foot atg-label">AI TOOLS HUB — SIX DOORS, NO NOISE, NO RANKINGS FOR SALE</div>
          </div>
        </section>
      </div>

      {/* DRAWER */}
      <div className={`atg-overlay ${tool ? "open" : ""}`} onClick={() => setTool(null)} />
      <aside className={`atg-drawer ${tool ? "open" : ""}`}>
        {tool && (
          <>
            <button className="atg-drawer-close" onClick={() => setTool(null)}><X size={16} /></button>
            <div className="atg-d-mono">{tool.name[0]}</div>
            <h2 className="atg-display">{tool.name}</h2>
            <div className="atg-d-cat atg-label">{tool.cat}</div>
            <p className="atg-d-desc">{tool.desc}</p>
            <ul className="atg-d-features">
              {tool.features.map((f) => (<li key={f}>— {f}</li>))}
            </ul>
            <div className="atg-d-pill atg-label">{tool.price}</div>
            <br />
            <a className="atg-d-visit" href={tool.url} target="_blank" rel="noopener noreferrer">
              Visit {tool.name} <ArrowRight size={13} />
            </a>
          </>
        )}
      </aside>
    </div>
  );
}