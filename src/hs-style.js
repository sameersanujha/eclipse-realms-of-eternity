// ECLIPSE — hero-select stylesheet (injected by src/hero-select.js)
// Cinematic dark-fantasy layer for the character-selection screen.
export const CSS = `
#classSelect.hs{
  position:relative; width:100%; height:100%; overflow:hidden; padding:0;
  display:flex; flex-direction:column; background:#080711; color:#e7e0cf;
  font-family:inherit;
}
#classSelect.hs *{box-sizing:border-box}
.hs-bg{position:absolute; inset:0; overflow:hidden; pointer-events:none; z-index:0}
.hs-scene{position:absolute; inset:-4%; width:108%; height:108%; opacity:.95;
  transform:translate3d(calc(var(--px,0) * -10px), calc(var(--py,0) * -8px),0);
  transition:transform .6s ease-out}
.hs-far{transform:translate3d(calc(var(--px,0) * 8px), calc(var(--py,0) * 5px),0); transition:transform .8s ease-out}
.hs-mid{transform:translate3d(calc(var(--px,0) * -16px), calc(var(--py,0) * -8px),0); transition:transform .8s ease-out}
.hs-near{transform:translate3d(calc(var(--px,0) * -30px), calc(var(--py,0) * -12px),0); transition:transform .8s ease-out}
.hs-stars circle{animation:hsTwinkle 6s ease-in-out infinite}
.hs-stars circle:nth-child(3n){animation-duration:9s}
@keyframes hsTwinkle{0%,100%{opacity:.2}50%{opacity:.8}}
.hs-islands{animation:hsDrift 22s ease-in-out infinite}
@keyframes hsDrift{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}

.hs-clouds{position:absolute; inset:0; pointer-events:none}
.hs-cloud{position:absolute; width:64vw; height:30vh; border-radius:50%;
  background:radial-gradient(closest-side, rgba(120,86,190,.18), rgba(120,86,190,0));
  filter:blur(22px); animation:hsCloud 64s linear infinite}
.hs-cloud.c2{background:radial-gradient(closest-side, rgba(66,135,255,.12), rgba(66,135,255,0)); animation-duration:88s; animation-direction:reverse}
.hs-cloud.c3{background:radial-gradient(closest-side, rgba(168,85,247,.12), rgba(168,85,247,0)); animation-duration:110s}
@keyframes hsCloud{from{transform:translateX(-30vw)}to{transform:translateX(130vw)}}

.hs-motes{position:absolute; inset:0; pointer-events:none}
.hs-mote{position:absolute; width:3px; height:3px; border-radius:50%;
  background:#cbb6ff; box-shadow:0 0 8px rgba(190,160,255,.85); opacity:.5;
  animation:hsMote linear infinite}
@keyframes hsMote{
  0%{transform:translateY(12vh) scale(.7); opacity:0}
  15%{opacity:.75}
  85%{opacity:.45}
  100%{transform:translateY(-92vh) scale(1.1); opacity:0}
}
.hs-vignette{position:absolute; inset:0; pointer-events:none;
  background:
    radial-gradient(ellipse at 50% 44%, rgba(8,7,17,0) 48%, rgba(8,7,17,.42) 80%, rgba(5,4,10,.86) 100%),
    linear-gradient(180deg, rgba(8,7,17,.6), rgba(8,7,17,0) 38%, rgba(8,7,17,.22) 74%, rgba(5,4,10,.82));
}

.hs-shell{position:relative; z-index:2; display:flex; flex-direction:column;
  min-height:100%; width:100%; padding:clamp(10px,1.6vh,22px) clamp(12px,2.2vw,40px) clamp(10px,1.4vh,18px)}
.hs-top{display:flex; align-items:center; justify-content:space-between; gap:14px}
.hs-top .hs-side{display:flex; align-items:center; gap:8px; min-width:150px}
.hs-top .hs-side.right{justify-content:flex-end}
.hs-titlewrap{flex:1; text-align:center}
.hs-titlewrap .cs-head{margin:0; max-width:none}
.hs-titlewrap h1{margin:0; display:flex; align-items:center; justify-content:center; gap:clamp(8px,2vw,20px);
  font-family:Georgia,'Times New Roman',serif; font-weight:400; white-space:nowrap;
  font-size:clamp(17px,2.1vw,30px); letter-spacing:clamp(3px,.7vw,10px); color:#f2e7c9;
  text-transform:uppercase; text-shadow:0 2px 18px #000,0 0 40px rgba(217,182,111,.22)}
.hs-titlewrap h1::before,.hs-titlewrap h1::after{content:""; display:block; height:1px; width:min(190px,17vw);
  background:linear-gradient(90deg,transparent,rgba(217,182,111,.62),transparent)}
.hs-sub{margin-top:6px; font-family:var(--mono); font-size:9.5px; letter-spacing:3.4px;
  color:#9b8f78; text-transform:uppercase}
.hs-sub b{color:#d9b66f; font-weight:400}

.hs-iconbtn{all:unset; cursor:pointer; min-width:38px; height:28px; padding:0 8px; display:inline-flex;
  align-items:center; justify-content:center; gap:5px;
  border:1px solid rgba(217,182,111,.28); color:#cbbf9f; font-family:var(--mono); font-size:8px; letter-spacing:1.4px;
  line-height:1;
  background:rgba(12,10,20,.65); transition:border-color .2s, color .2s, box-shadow .2s}
.hs-iconbtn:hover{border-color:rgba(217,182,111,.7); color:#f4e7c4; box-shadow:0 0 16px rgba(217,182,111,.25)}
.hs-iconbtn.off{color:#6f6880; border-color:rgba(120,110,140,.25)}

.hs-body{flex:1; display:flex; align-items:stretch; justify-content:center; overflow:hidden;
  gap:clamp(14px,2vw,30px); padding-top:clamp(2px,1.4vh,16px); min-height:0; width:100%}
.hs-showcase{position:relative; flex:1 1 0; max-width:none; min-width:0; display:flex; flex-direction:column;
  justify-content:center; overflow:hidden}
.hs-stage{position:relative; flex:0 0 auto; height:clamp(360px,58vh,600px); width:100%}

.hs-card{position:absolute; left:50%; top:50%; width:clamp(224px,20.4vw,300px); aspect-ratio:306/512;
  padding:0; display:flex; flex-direction:column; align-items:center; cursor:pointer;
  background:linear-gradient(180deg,rgba(30,25,44,.94),rgba(12,10,20,.97) 46%,rgba(7,6,12,.98));
  clip-path:polygon(0 0,100% 0,100% 84%,50% 100%,0 84%);
  border:0; border-radius:0;
  box-shadow:inset 0 0 0 1px rgba(217,182,111,.20), 0 30px 70px rgba(0,0,0,.72);
  transition:transform .55s cubic-bezier(.18,.86,.24,1), opacity .4s ease, filter .4s ease, box-shadow .4s ease;
  will-change:transform;
}
.hs-card::before{content:""; position:absolute; inset:0; pointer-events:none;
  background:radial-gradient(ellipse 66% 34% at 50% 6%, rgba(217,182,111,.12), transparent 72%)}
.hs-card::after{content:""; position:absolute; inset:8px; pointer-events:none;
  clip-path:polygon(0 0,100% 0,100% 84%,50% 99%,0 84%);
  border:1px solid rgba(217,182,111,.13)}
.hs-card .hs-art{position:relative; width:100%; flex:1 1 auto; min-height:0; display:flex; align-items:flex-end; justify-content:center;
  overflow:hidden}
.hs-card .hs-art img.hs-painted{position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:top center; z-index:2}
.hs-figure{width:100%; height:100%; display:block}
.hs-card .hs-plate{width:100%; padding:4px 12px 38px; text-align:center; position:relative; z-index:3}
.hs-card .hs-cname{font-family:Georgia,'Times New Roman',serif; font-size:clamp(13px,1.2vw,18px);
  letter-spacing:2px; text-shadow:0 2px 14px #000,0 0 22px rgba(0,0,0,.9); text-transform:uppercase; line-height:1.15; text-shadow:0 2px 12px #000}
.hs-card .hs-crole{font-family:var(--mono); font-size:8.5px; letter-spacing:2px; color:#9a8f7a;
  text-transform:uppercase; margin-top:4px}
.hs-card .hs-ctags{display:flex; justify-content:center; gap:4px; margin-top:7px; flex-wrap:wrap}
.hs-card .hs-ctag{font-size:6.8px; letter-spacing:1.1px; text-transform:uppercase; color:#c0b6a0;
  padding:1.5px 5px; border:1px solid rgba(217,182,111,.2); background:rgba(10,9,16,.72)}
.hs-card.class-card.sel{background:linear-gradient(180deg,rgba(30,25,44,.95),rgba(12,10,20,.97) 46%,rgba(7,6,12,.98))}
.hs-card.class-card{background:linear-gradient(180deg,rgba(30,25,44,.94),rgba(12,10,20,.97) 46%,rgba(7,6,12,.98))}
.hs-card.sel{box-shadow:inset 0 0 0 1px rgba(245,220,160,.7), 0 36px 92px rgba(0,0,0,.82), 0 0 74px rgba(150,110,210,.3), 0 0 0 1px rgba(245,220,160,.18)}
.hs-card.sel::before{background:radial-gradient(ellipse 68% 36% at 50% 6%, rgba(245,220,160,.22), transparent 74%)}
.hs-figure .hs-float{animation:hsIdle 7.5s ease-in-out infinite}
@keyframes hsIdle{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.hs-card.hovered{filter:brightness(1.12)}
.hs-card.locked{filter:grayscale(.72) brightness(.6)}
.hs-card .hs-lock{position:absolute; inset:0; z-index:4; display:grid; place-items:center; gap:8px; align-content:center;
  background:radial-gradient(ellipse at 50% 40%, rgba(8,6,12,.55), rgba(5,4,9,.92))}
.hs-card .hs-lock .lk{font-size:30px; color:#c9a96a; filter:drop-shadow(0 0 14px rgba(217,182,111,.5))}
.hs-card .hs-lock .txt{font-family:var(--mono); font-size:8px; letter-spacing:3px; color:#9a8a68}
.hs-card.divine{box-shadow:inset 0 0 0 1px rgba(255,231,170,.75), 0 36px 92px rgba(0,0,0,.8), 0 0 90px rgba(217,182,111,.32)}
.hs-card.divine::after{border-color:rgba(255,231,170,.34)}
.hs-card .hs-crownmark{position:absolute; top:6px; left:50%; transform:translateX(-50%); z-index:5;
  color:#f0d89a; font-size:10px; letter-spacing:4px; opacity:.75}

.hs-controls{display:flex; align-items:center; justify-content:center; gap:clamp(6px,1.6vw,22px); padding-top:clamp(2px,1vh,10px)}
.hs-arrow{all:unset; cursor:pointer; width:clamp(38px,3.4vw,52px); height:clamp(38px,3.4vw,52px); display:grid; place-items:center;
  border:1px solid rgba(217,182,111,.3); color:#dcc9a0; font-size:clamp(14px,1.3vw,18px);
  background:linear-gradient(180deg,rgba(28,20,40,.9),rgba(10,8,16,.9));
  box-shadow:0 8px 24px rgba(0,0,0,.6), inset 0 0 18px rgba(120,80,180,.14);
  transition:transform .15s ease, border-color .2s, box-shadow .25s, color .2s}
.hs-arrow:hover{color:#fff2cc; border-color:rgba(217,182,111,.72); transform:translateY(-1px);
  box-shadow:0 10px 26px rgba(0,0,0,.65), 0 0 22px rgba(217,182,111,.28)}
.hs-arrow:active{transform:translateY(1px) scale(.97)}

.hs-claim{position:relative; isolation:isolate; overflow:hidden; cursor:pointer;
  min-width:clamp(240px,26vw,360px); padding:clamp(11px,1.5vh,17px) 28px;
  font-family:Georgia,'Times New Roman',serif; font-size:clamp(15px,1.45vw,21px); letter-spacing:clamp(2px,.35vw,4px);
  text-transform:uppercase; color:#f4e7c2;
  background:linear-gradient(180deg,#2b1739 0%,#1a0f24 46%,#110a18 100%);
  border:1px solid rgba(217,182,111,.6);
  box-shadow:0 0 0 4px rgba(8,7,17,.9), 0 0 0 5px rgba(217,182,111,.3), 0 18px 46px rgba(0,0,0,.75), inset 0 0 34px rgba(150,100,205,.2);
  transition:filter .18s ease, transform .12s ease, box-shadow .25s;
}
.hs-claim::before{content:""; position:absolute; inset:-60% -30%; z-index:-1;
  background:conic-gradient(from 0deg, transparent 0deg, rgba(217,182,111,.22) 40deg, transparent 120deg, transparent 240deg, rgba(168,85,247,.22) 300deg, transparent 360deg);
  animation:hsSweep 7s linear infinite; opacity:.75}
@keyframes hsSweep{to{transform:rotate(1turn)}}
.hs-claim:hover:not(:disabled){filter:brightness(1.22); box-shadow:0 0 0 4px rgba(8,7,17,.9), 0 0 0 5px rgba(217,182,111,.55), 0 20px 54px rgba(0,0,0,.8), 0 0 46px rgba(217,182,111,.3)}
.hs-claim:active:not(:disabled){transform:translateY(1px) scale(.995)}
.hs-claim:disabled{opacity:.42; cursor:default; filter:none}
.hs-claim .hs-claim-sub{display:block; margin-top:3px; font-family:var(--mono); font-size:8.5px; letter-spacing:2.4px; color:#a4936f}

.hs-subrow{display:flex; align-items:center; justify-content:space-between; gap:12px; padding-top:clamp(2px,1vh,10px)}
.hs-subrow .seed-row{display:flex; align-items:center; gap:7px; margin:0;
  font-family:var(--mono); font-size:9px; letter-spacing:1.6px; color:#8b8270; text-transform:uppercase}
.hs-subrow .seed-row input{width:112px; padding:4px 7px; font-size:10px; color:#d9d1bc;
  background:rgba(9,8,14,.85); border:1px solid rgba(217,182,111,.22); outline:none}
.hs-subrow .seed-row input:focus{border-color:rgba(217,182,111,.6)}
.hs-subrow .btn{font-size:9px; padding:5px 12px; letter-spacing:1.8px; opacity:.75;
  background:rgba(12,10,19,.75); border:1px solid rgba(217,182,111,.24); color:#cbbf9f}
.hs-subrow .btn:hover{opacity:1; border-color:rgba(217,182,111,.6); box-shadow:0 0 16px rgba(217,182,111,.18)}

.hs-info{position:relative; flex:0 0 auto; width:clamp(300px,27vw,412px); align-self:center;
  max-height:100%; overflow:auto; overscroll-behavior:contain;
  background:linear-gradient(180deg,rgba(20,16,30,.92),rgba(9,8,15,.95));
  border:1px solid rgba(217,182,111,.26);
  box-shadow:0 24px 60px rgba(0,0,0,.7), inset 0 0 50px rgba(100,70,160,.10);
  padding:clamp(14px,1.8vh,22px) clamp(14px,1.5vw,22px)
}
.hs-info::-webkit-scrollbar{width:6px}
.hs-info::-webkit-scrollbar-thumb{background:rgba(217,182,111,.24)}
.hs-info .corner{position:absolute; width:16px; height:16px; border-color:rgba(217,182,111,.5); border-style:solid; border-width:0; pointer-events:none}
.hs-info .corner.tl{top:5px; left:5px; border-top-width:1px; border-left-width:1px}
.hs-info .corner.tr{top:5px; right:5px; border-top-width:1px; border-right-width:1px}
.hs-info .corner.bl{bottom:5px; left:5px; border-bottom-width:1px; border-left-width:1px}
.hs-info .corner.br{bottom:5px; right:5px; border-bottom-width:1px; border-right-width:1px}
.hs-ihead .hs-role{font-family:var(--mono); font-size:9.5px; letter-spacing:2.4px; text-transform:uppercase; color:#b3a284}
.hs-ihead h2{margin:3px 0 0; font-family:Georgia,'Times New Roman',serif; font-weight:400;
  font-size:clamp(20px,1.9vw,28px); letter-spacing:2.6px; text-transform:uppercase; line-height:1.1;
  text-shadow:0 2px 16px #000}
.hs-ihead .hs-subline{margin-top:5px; font-size:10.5px; letter-spacing:1.6px; color:#a99c85; text-transform:uppercase}
.hs-idivider{height:1px; margin:11px 0 10px;
  background:linear-gradient(90deg,rgba(217,182,111,.05),rgba(217,182,111,.42),rgba(217,182,111,.05))}
.hs-idesc{margin:0 0 9px; font-size:11.5px; line-height:1.6; color:#b7ae9d}
.hs-chips{display:flex; flex-wrap:wrap; gap:5px; margin-bottom:12px}
.hs-chip{font-size:9px; letter-spacing:1.4px; text-transform:uppercase; color:#d3c8ad;
  padding:3px 7px; border:1px solid rgba(217,182,111,.22); background:rgba(14,12,21,.8)}

.hs-sh{display:flex; align-items:center; gap:8px; margin:9px 0 6px;
  font-family:var(--mono); font-size:9.5px; letter-spacing:2.6px; text-transform:uppercase; color:#b9ab8c}
.hs-sh::after{content:""; flex:1; height:1px; background:linear-gradient(90deg,rgba(217,182,111,.28),transparent)}
.hs-rows{display:grid; gap:5px}
.hs-row{display:grid; grid-template-columns:16px 44px 1fr 54px; align-items:center; gap:7px}
.hs-row .ic{width:14px; height:14px; display:grid; place-items:center; opacity:.95}
.hs-row .ic svg{width:13px; height:13px}
.hs-row .lbl{font-family:var(--mono); font-size:9px; letter-spacing:1.3px; color:#aaa2b8; text-transform:uppercase}
.hs-row .track{height:6px; background:rgba(6,5,10,.92); border:1px solid rgba(217,182,111,.14); overflow:hidden; position:relative}
.hs-row .fill{display:block; height:100%; width:0; border-radius:1px; transition:width .8s cubic-bezier(.2,.9,.2,1);
  box-shadow:0 0 12px currentColor, inset 0 0 6px rgba(255,255,255,.25)}
.hs-row .val{font-family:var(--mono); font-size:9.5px; color:#e2d9c4; text-align:right}

.hs-passive{display:flex; gap:9px; padding:8px 9px; margin-top:2px;
  border:1px solid rgba(217,182,111,.18); background:linear-gradient(120deg,rgba(217,182,111,.08),rgba(10,8,16,.4))}
.hs-passive .pi{width:26px; height:26px; flex:none; display:grid; place-items:center; font-size:13px;
  border:1px solid rgba(217,182,111,.35); color:#f0d89a; background:rgba(9,7,14,.7)}
.hs-passive b{display:block; font-size:11.5px; letter-spacing:.6px; color:#ecdfc2}
.hs-passive span{display:block; margin-top:2px; font-size:10.5px; line-height:1.5; color:#aaa190}

.hs-abs{display:grid; grid-template-columns:repeat(3,1fr); gap:7px; margin-top:2px}
.hs-ab{position:relative; aspect-ratio:1; display:grid; place-items:center; cursor:help;
  border:1px solid rgba(217,182,111,.22);
  background:radial-gradient(circle at 50% 30%, rgba(60,45,90,.55), rgba(9,8,15,.95) 72%);
  transition:border-color .2s, box-shadow .2s, transform .2s}
.hs-ab:hover{border-color:rgba(217,182,111,.65); box-shadow:0 0 20px rgba(168,85,247,.25); transform:translateY(-2px)}
.hs-ab .g{font-size:17px; filter:drop-shadow(0 2px 6px #000)}
.hs-ab .k{position:absolute; bottom:3px; right:4px; font-family:var(--mono); font-size:8px; color:#9d9178}
.hs-ab .nm{position:absolute; inset:auto 3px 11px; text-align:center; font-size:8px; letter-spacing:.5px;
  text-transform:uppercase; color:#bcae94; overflow:hidden; text-overflow:ellipsis; white-space:nowrap}
.hs-ab.ult{border-color:rgba(217,182,111,.45);
  background:radial-gradient(circle at 50% 30%, rgba(150,90,40,.5), rgba(12,8,14,.96) 72%)}
.hs-tip{position:absolute; left:50%; bottom:calc(100% + 8px); transform:translate(-50%,4px);
  width:210px; padding:9px 10px; z-index:30; pointer-events:none;
  background:linear-gradient(180deg,rgba(16,13,24,.98),rgba(8,7,13,.98));
  border:1px solid rgba(217,182,111,.4); box-shadow:0 14px 34px rgba(0,0,0,.75);
  opacity:0; transition:opacity .16s ease, transform .16s ease}
.hs-ab:hover .hs-tip,.hs-ab:focus .hs-tip{opacity:1; transform:translate(-50%,0)}
.hs-tip .t{font-family:Georgia,serif; font-size:11.5px; color:#f0e3c4; letter-spacing:.6px}
.hs-tip .d{margin-top:4px; font-size:10px; line-height:1.5; color:#a79c88}
.hs-tip .m{margin-top:6px; display:flex; gap:10px; font-family:var(--mono); font-size:8px; color:#8f84a0}
.hs-tip .m b{color:#cbb998; font-weight:400}

.hs-sealed{padding:12px; border:1px solid rgba(217,182,111,.28); background:rgba(10,8,14,.6); text-align:center}
.hs-sealed .lk{font-size:22px; color:#c9a96a; filter:drop-shadow(0 0 12px rgba(217,182,111,.5))}
.hs-sealed b{display:block; margin-top:6px; font-size:11px; letter-spacing:1.6px; color:#e2cfa4; text-transform:uppercase}
.hs-sealed p{margin:6px 0 0; font-size:10.5px; line-height:1.6; color:#9b917e}

.hs-note{margin-top:9px; font-family:var(--mono); font-size:9px; letter-spacing:1.3px; color:#8b8399; text-align:center}

.hs-modal{position:fixed; inset:0; z-index:60; display:grid; place-items:center; padding:20px;
  background:rgba(4,3,8,.8); backdrop-filter:blur(5px)}
.hs-modal .box{max-width:620px; width:100%; max-height:82vh; overflow:auto; padding:20px 22px;
  background:linear-gradient(180deg,rgba(22,17,33,.98),rgba(9,8,15,.99));
  border:1px solid rgba(217,182,111,.4); box-shadow:0 30px 80px rgba(0,0,0,.8)}
.hs-modal h3{margin:0 0 4px; font-family:Georgia,serif; font-size:17px; letter-spacing:3px;
  color:#f2e4c2; text-transform:uppercase; font-weight:400}
.hs-modal .lead{margin:0 0 12px; font-size:11px; color:#9d9382; line-height:1.6}
.hs-modal dl{display:grid; grid-template-columns:96px 1fr; gap:8px 12px; margin:0; font-size:11px; line-height:1.55}
.hs-modal dt{font-family:var(--mono); font-size:9px; letter-spacing:1.6px; color:#d9b66f; text-transform:uppercase}
.hs-modal dd{margin:0; color:#a9a08e}
.hs-modal .x{all:unset; cursor:pointer; float:right; color:#cbbf9f; padding:2px 6px; border:1px solid rgba(217,182,111,.3)}

.hs-unlock-flash{position:fixed; inset:0; z-index:70; pointer-events:none;
  background:radial-gradient(circle at 50% 50%, rgba(255,238,190,.85), rgba(217,182,111,.35) 26%, rgba(168,110,255,.18) 52%, transparent 72%);
  animation:hsUnlock 2.6s ease-out forwards}
@keyframes hsUnlock{0%{opacity:0; transform:scale(.6)}18%{opacity:1; transform:scale(1)}
  60%{opacity:.65} 100%{opacity:0; transform:scale(1.25)}}
.hs-unlock-flash::after{content:""; position:absolute; inset:0;
  background:repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,238,190,.22) 0deg 2deg, transparent 2deg 12deg);
  animation:hsRays 2.6s ease-out forwards; mix-blend-mode:screen}
@keyframes hsRays{0%{opacity:0; transform:scale(.4) rotate(0)}30%{opacity:.85}100%{opacity:0; transform:scale(1.4) rotate(28deg)}}

#classSelect.hs .cs-detail{display:none}
#classSelect.hs .hs-hidden{position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); opacity:0; pointer-events:none}

#classSelect.hs.calm *{animation:none !important; transition-duration:.12s !important}
#classSelect.hs.calm .hs-motes{display:none}

@media (max-width:1180px),(max-height:700px){
  #classSelect.hs{overflow:auto}
  .hs-body{flex-direction:column; justify-content:flex-start; overflow:visible; align-items:stretch; gap:10px}
  .hs-info{order:1}
  .hs-showcase{order:2}
  .hs-showcase{max-width:none}
  .hs-stage{height:clamp(290px,42vh,420px)}
  .hs-info{width:100%; max-height:min(46vh,340px); align-self:stretch}
  .hs-card{width:clamp(186px,22vw,236px)}
  .hs-top .hs-side{min-width:0}
  .hs-subrow{flex-wrap:wrap}
}
@media (max-height:840px){
  .hs-ihead h2{font-size:clamp(18px,1.7vw,23px)}
  .hs-idesc{font-size:10.5px; line-height:1.5; margin-bottom:7px}
  .hs-sh{margin:6px 0 4px}
  .hs-rows{gap:3px}
  .hs-row .track{height:5px}
  .hs-chips{margin-bottom:8px; gap:4px}
  .hs-chips .hs-chip{padding:2px 6px}
  .hs-passive{padding:6px 8px}
  .hs-passive span{font-size:9.8px; line-height:1.45}
  .hs-ab .g{font-size:14px}
  .hs-ab .nm{font-size:7.2px}
  .hs-row .lbl{font-size:8.4px}
  .hs-sh{font-size:9px}
  .hs-idivider{margin:8px 0 7px}
}
@media (max-width:720px){
  .hs-sub{display:none}
  .hs-card{width:clamp(150px,44vw,200px)}
  .hs-card .hs-art{min-height:0}
  .hs-card .hs-ctags{display:none}
  .hs-info{max-height:44vh}
  .hs-claim{min-width:0; width:100%}
  .hs-controls .hs-claim{flex:1}
  .hs-row{grid-template-columns:14px 38px 1fr 46px}
  .hs-subrow .seed-row{display:none}
}

@media (max-width:640px){
  #classSelect.hs .hs-top{gap:8px; padding:10px 12px 0}
  #classSelect.hs .hs-logo{font-size:clamp(18px,6vw,26px); letter-spacing:6px}
  #classSelect.hs .hs-sub{display:none}
  #classSelect.hs .hs-stage{height:clamp(220px,34vh,300px)}
  #classSelect.hs .hs-card{width:clamp(132px,40vw,180px)}
  #classSelect.hs .hs-plate .hs-cname{font-size:11px}
  #classSelect.hs .hs-plate .hs-crole{font-size:8px}
  #classSelect.hs .hs-ctags{display:none}
  #classSelect.hs .hs-info{max-height:40vh; padding:10px 12px}
  #classSelect.hs .hs-ihead h2{font-size:clamp(15px,4.5vw,20px)}
  #classSelect.hs .hs-idesc{font-size:9.5px; line-height:1.45; margin-bottom:6px}
  #classSelect.hs .hs-sh{font-size:8.5px; margin:5px 0 3px}
  #classSelect.hs .hs-row{grid-template-columns:12px 34px 1fr 40px; gap:3px}
  #classSelect.hs .hs-row .lbl{font-size:8px}
  #classSelect.hs .hs-row .val{font-size:8.5px}
  #classSelect.hs .hs-row .track{height:4px}
  #classSelect.hs .hs-chips .hs-chip{font-size:8px; padding:2px 5px}
  #classSelect.hs .hs-passive{padding:5px 7px}
  #classSelect.hs .hs-passive span{font-size:9px; line-height:1.4}
  #classSelect.hs .hs-ab{padding:4px 5px}
  #classSelect.hs .hs-ab .g{font-size:12px}
  #classSelect.hs .hs-ab .nm{font-size:6.8px}
  #classSelect.hs .hs-foot{padding:8px 12px 12px; gap:6px; flex-wrap:wrap}
  #classSelect.hs .hs-controls{gap:6px; flex-wrap:wrap}
  #classSelect.hs .hs-navbtn{width:34px; height:34px; font-size:14px}
  #classSelect.hs .hs-claim{width:100%; padding:9px 12px; font-size:12px}
  #classSelect.hs .hs-toggles{gap:8px; font-size:9px}
  #classSelect.hs .hs-frame{opacity:.85}
  #classSelect.hs .hs-info .hs-cap{display:none}
}
@media (max-height:520px) and (orientation:landscape){
  #classSelect.hs .hs-stage{height:clamp(180px,30vh,240px)}
  #classSelect.hs .hs-info{max-height:46vh}
  #classSelect.hs .hs-card{width:clamp(120px,20vw,170px)}
  #classSelect.hs .hs-top{padding:6px 10px 0}
  #classSelect.hs .hs-logo{font-size:18px}
}

/* ---- responsive hardening: mobile / short screens ----
   The details panel scrolls instead of spilling over the carousel, cards are
   sized from the stage height (never taller than it), and the Claim row is a
   sticky bar so it is always reachable. ---- */
@media (max-width:1180px),(max-height:700px){
  #classSelect.hs{height:100%; overflow-y:auto; overflow-x:hidden; overscroll-behavior:contain; -webkit-overflow-scrolling:touch}
  #classSelect.hs .hs-shell{min-height:100%; padding-bottom:104px}
  #classSelect.hs .hs-body{flex-direction:column; justify-content:flex-start; overflow:visible; align-items:stretch; gap:10px; min-height:0}
  #classSelect.hs .hs-showcase{flex:0 0 auto; overflow:visible; order:2}
  #classSelect.hs .hs-stage{height:clamp(230px,34vh,330px)}
  #classSelect.hs .hs-card{width:auto; height:clamp(215px,32vh,310px); max-width:44vw}
  #classSelect.hs .hs-info{width:100%; order:1; max-height:min(40vh,320px); overflow-y:auto !important; -webkit-overflow-scrolling:touch}
  #classSelect.hs .hs-info .hs-cap{display:none}
  #classSelect.hs .hs-controls{position:sticky; bottom:0; z-index:40; flex-wrap:nowrap; gap:10px;
    padding:10px 0 12px; background:linear-gradient(180deg, rgba(8,7,17,0), rgba(8,7,17,.94) 34%)}
  #classSelect.hs .hs-claim{flex:1 1 auto; width:auto; min-width:0; padding:12px 14px}
  #classSelect.hs .hs-controls .hs-arrow{flex:0 0 auto}
}
@media (max-width:640px){
  #classSelect.hs .hs-stage{height:clamp(200px,30vh,280px)}
  #classSelect.hs .hs-card{height:clamp(190px,28vh,260px); max-width:52vw}
  #classSelect.hs .hs-info{max-height:36vh}
}
@media (max-height:520px) and (orientation:landscape){
  #classSelect.hs .hs-shell{padding-bottom:84px}
  #classSelect.hs .hs-top{padding-bottom:2px}
  #classSelect.hs .hs-stage{height:clamp(140px,24vh,200px)}
  #classSelect.hs .hs-card{height:clamp(120px,22vh,185px); max-width:38vw}
  #classSelect.hs .hs-info{max-height:22vh; padding-top:8px}
  #classSelect.hs .hs-idesc{display:none}
}
`;
