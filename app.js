(function(){
'use strict';
var THEMES=[
  {id:'classic',label:'Classic Cream',bg:'#fff8ec',ink:'#26324d',accent:'#9a3b26'},
  {id:'ocean',label:'Ocean Blue',bg:'#eaf5f9',ink:'#11414f',accent:'#17708c'},
  {id:'meadow',label:'Meadow Green',bg:'#eef7e9',ink:'#24402a',accent:'#4d7c3a'},
  {id:'sunset',label:'Sunset Peach',bg:'#fdeee6',ink:'#4d2c1e',accent:'#c05a2e'}
];
var TEXT_SIZES=['small','medium','large'];
var PAPERS=['Letter','A4'];
var FIELD_LIMITS={frontHeading:60,frontSub:140,insideRight:650,insideLeft:300,backSignoff:80};
var SAMPLE={
  frontHeading:'Happy Birthday!',
  frontSub:'Wishing you a wonderful day',
  insideRight:'Dear Sam,\n\nWishing you a year full of good health, good company and plenty of reasons to celebrate. Thank you for every laugh and every kindness along the way.\n\nHave a wonderful birthday!',
  insideLeft:'With love and best wishes,',
  backSignoff:'Made with FoldCard by Moza',
  theme:'classic',
  textSize:'medium',
  paper:'Letter'
};
function str(v){return v==null?'':String(v);}
function getTheme(id){for(var i=0;i<THEMES.length;i++){if(THEMES[i].id===id)return THEMES[i];}return null;}
function validate(state){
  state=state||{};
  var errors=[];
  var labels={frontHeading:'Front heading',frontSub:'Front subheading',insideRight:'Inside message (main text)',insideLeft:'Inside message (closing lines)',backSignoff:'Back sign-off'};
  Object.keys(FIELD_LIMITS).forEach(function(k){
    var v=str(state[k]);
    if(v.length>FIELD_LIMITS[k])errors.push(labels[k]+' is over its '+FIELD_LIMITS[k]+' character limit ('+v.length+' characters) — shorten it so nothing clips at the fold.');
  });
  if(!str(state.frontHeading).trim())errors.push('Front heading is empty — add a heading for the front cover.');
  if(!str(state.insideRight).trim())errors.push('Inside message (main text) is empty — add the main inside message.');
  if(!getTheme(state.theme))errors.push('Choose one of the built-in themes.');
  if(TEXT_SIZES.indexOf(state.textSize)<0)errors.push('Choose a text size: small, medium or large.');
  if(PAPERS.indexOf(state.paper)<0)errors.push('Choose US Letter or A4 paper.');
  return {ok:errors.length===0,errors:errors};
}
function layoutSheets(state){
  state=state||{};
  var front={slot:'front',title:'FRONT',heading:str(state.frontHeading),sub:str(state.frontSub)};
  var back={slot:'back',title:'BACK',signoff:str(state.backSignoff)};
  var insideRight={slot:'insideRight',title:'INSIDE RIGHT',body:str(state.insideRight)};
  var insideLeft={slot:'insideLeft',title:'INSIDE LEFT',body:str(state.insideLeft)};
  // Side 1 (outside), as viewed: BACK on the left, FRONT on the right.
  // Side 2 (inside of the same sheet), as printed on the reverse and flipped
  // on the long edge: INSIDE RIGHT on the left, INSIDE LEFT on the right.
  // After the fold this lands as the inside-left / inside-right spread.
  return [
    {id:'outside',side:1,label:'Side 1 — Outside (printed first)',panels:[back,front]},
    {id:'inside',side:2,label:'Side 2 — Inside, as printed on the reverse (flip on long edge)',panels:[insideRight,insideLeft]}
  ];
}
window.FoldCardLib={THEMES:THEMES,TEXT_SIZES:TEXT_SIZES,PAPERS:PAPERS,FIELD_LIMITS:FIELD_LIMITS,SAMPLE:SAMPLE,getTheme:getTheme,validate:validate,layoutSheets:layoutSheets};

function $(id){return document.getElementById(id);}
var ids=['frontHeading','frontSub','insideRight','insideLeft','backSignoff','theme','textSize','paper'];
function readState(){
  var s={};
  ids.forEach(function(id){s[id]=$(id).value;});
  return s;
}
function applyState(s){
  ids.forEach(function(id){$(id).value=str(s[id]);});
}
function panelEl(panel,theme){
  var el=document.createElement('div');
  el.className='panel-card slot-'+panel.slot;
  el.setAttribute('data-slot',panel.slot);
  var kick=document.createElement('div');
  kick.className='panel-kicker';
  kick.textContent=panel.title;
  el.appendChild(kick);
  if(panel.slot==='front'){
    var h=document.createElement('div');h.className='front-heading';h.textContent=panel.heading;el.appendChild(h);
    var sub=document.createElement('div');sub.className='front-sub';sub.textContent=panel.sub;el.appendChild(sub);
  }else if(panel.slot==='back'){
    var b=document.createElement('div');b.className='back-signoff';b.textContent=panel.signoff;el.appendChild(b);
    var note=document.createElement('div');note.className='back-note';note.textContent='FoldCard';el.appendChild(note);
  }else{
    var body=document.createElement('div');body.className='panel-body';body.textContent=panel.body;el.appendChild(body);
  }
  return el;
}
function render(){
  var state=readState();
  var theme=getTheme(state.theme)||THEMES[0];
  var sheets=layoutSheets(state);
  var preview=$('preview');
  preview.textContent='';
  sheets.forEach(function(sheetDef){
    var wrap=document.createElement('div');wrap.className='sheet-wrap';
    var cap=document.createElement('div');cap.className='sheet-caption';cap.textContent=sheetDef.label;wrap.appendChild(cap);
    var sheet=document.createElement('div');
    sheet.className='sheet sheet-'+sheetDef.id+' paper-'+String(state.paper).toLowerCase();
    sheet.setAttribute('data-sheet',sheetDef.id);
    sheet.setAttribute('data-theme',theme.id);
    sheet.setAttribute('data-textsize',state.textSize);
    sheet.style.setProperty('--card-bg',theme.bg);
    sheet.style.setProperty('--card-ink',theme.ink);
    sheet.style.setProperty('--card-accent',theme.accent);
    sheetDef.panels.forEach(function(p){sheet.appendChild(panelEl(p,theme));});
    wrap.appendChild(sheet);
    preview.appendChild(wrap);
  });
  var rule='@page { size: '+state.paper+' landscape; margin: 10mm; }';
  $('pageRule').textContent=rule;
  var v=validate(state);
  var status=$('status');
  if(v.ok){
    status.textContent='Ready to print. Print double-sided, flip on long edge, landscape, actual size.';
    status.className='ok';
  }else{
    status.textContent=v.errors.join(' ');
    status.className='err';
  }
  $('printBtn').disabled=!v.ok;
}
ids.forEach(function(id){
  $(id).addEventListener('input',render);
  $(id).addEventListener('change',render);
});
$('sampleBtn').addEventListener('click',function(){applyState(SAMPLE);render();});
$('printBtn').addEventListener('click',function(){window.print();});
applyState(SAMPLE);
render();
})();
