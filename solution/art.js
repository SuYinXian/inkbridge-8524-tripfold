/* Inline vector artwork. All geometry is drawn here; no external assets. */
(() => {
  const paths={
    home:'M3 4h7v7H3z M14 4h7v5h-7z M3 15h7v6H3z M14 13h7v8h-7z',
    book:'M5 5a2 2 0 0 1 2-2h12v18H7a2 2 0 0 1-2-2z M5 19a2 2 0 0 1 2-2h12 M9 7h6 M9 11h4',
    swap:'M3 7h17l-4-4 M21 17H4l4 4 M20 7l-4 4 M4 17l4-4',
    more:'M5 12h.1 M12 12h.1 M19 12h.1',
    arrow:'M4 12h16m-6-6 6 6-6 6',
    next:'m9 6 6 6-6 6',back:'m15 6-6 6 6 6',
    down:'m6 9 6 6 6-6',
    plus:'M4 12h16 M12 4v16',close:'m6 6 12 12 M6 18 18 6',
    calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2 M7 3v4 M17 3v4 M3 10h18 M8 14h.1m4 0h.1m4 0h.1M8 17h.1m4 0h.1',
    group:'M12.5 8A3.8 3.8 0 1 1 5 8a3.8 3.8 0 1 1 7.5 0 M2 20v-1a6.8 5 0 0 1 13.5 0v1 M16 5q6 3 0 6 M18 14q4 1 4 6',
    pin:'M19.5 10q0 5-7.5 12Q4.5 15 4.5 10a7.5 7.5 0 1 1 15 0 M14.6 10a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 1 1 5.2 0',
    search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M16 16l5 5',
    filter:'M3 7h8m5 0h5 M3 17h4m5 0h9 M16 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M12 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
    food:'M4 3v5a3.3 3.3 0 0 0 6.6 0V3 M7.3 3v18 M19 3c-3 1-5 5-5 10h5 M19 3v18',
    stay:'M3 5v15 M3 16h18v4 M21 16v-5q0-2-2-2h-6v7 M10 11a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 1 1 4.4 0 M3 14h9',
    ride:'M8 3h8q3 0 3 3v9q0 3-3 3H8q-3 0-3-3V6q0-3 3-3 M6 6h12M6 12h12M12 6v6 M8 15h.1m7.8 0h.1 M9 18l-3 3 M15 18l3 3',
    visit:'M3 5h18v5a2.2 2.2 0 0 0 0 4v5H3v-5a2.2 2.2 0 0 0 0-4z M15 5v2 M15 11v2 M15 17v2',
    shop:'M5 8h14l1.5 13h-17z M9 10V6a3 3 0 0 1 6 0v4',
    other:'M4 5h14q2 0 2 2v12H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2l12-2v3 M21 10h-6a2 2 0 0 0 0 4h6z',
    check:'m4 12 5 5L20 6', undo:'M4 10h11a5 5 0 0 1 0 10H9 M9 5l-5 5 5 5',
    download:'M12 3v12 M7 10l5 5 5-5 M4 15v5h16v-5',
    info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 16v-5h-1 M12 7.5h.01',
    rates:'M4 8a9 9 0 0 1 16 0l-4-1 M20 8V3 M20 16a9 9 0 0 1-16 0l4 1 M4 16v5 M9 9l3 3 3-3 M12 12v4 M10 13h4',
    shield:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M8 11l3 3 5-5',
    audit:'M8 5H5v16h14V5h-3 M8 3h8v4H8z M8 13l3 3 5-5',
    edit:'M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1zM14 6l4 4',
    clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 6v6l4 2'
  };
  function icon(name,size=18) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="${name==='more'?3.5:1.8}" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`;
  }
  const logo='<svg width="37" height="37" viewBox="0 0 40 40" aria-hidden="true"><rect x="1" y="1" width="38" height="38" rx="12" fill="#ed633d"/><path fill="#ffdcaa" d="m8 17 25-8-15 24-2-11Z"/><path fill="#fffaf2" d="m8 17 25-8-17 13Zm10 7 15-15-6 20Z"/><path fill="#ab4528" d="m18 24 4 2-4 7Z"/></svg>';
  const hair=[
    'M10 23C4 9 16 3 23 6q13 0 11 18l-4-6q-5-1-9-6-3 7-9 8l-1 9Z',
    'M10 22 7 12l5 1Q12 7 20 7l-1-3 8 3q11 0 7 14l-4-4-3 1-2-3-12 3-3 7Z',
    'M8 28Q3 10 19 6q14-3 17 13l-2 11-4-11H20l-1-6-1 6h-5l-1 9Z',
    'M11 23Q4 22 8 15q-1-7 6-7 2-6 9-3 6-3 8 3 8 2 4 10l-3 5-2-7q-4 2-7-2-5 4-9 2Z'
  ];
  function avatar(i,size=32) {
    const [bg,coat,h,face]=[['#ffcf9c','#d85036','#442f2c','#ffdbb7'],['#acd9d2','#23585c','#243437','#edb281'],['#f6c9ce','#cf6371','#6b3930','#ffdab1'],['#c4d0e9','#475d88','#222b3a','#f8cfa4']][i];
    return `<svg class="avatar" width="${size}" height="${size}" viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" fill="${bg}"/>${i===0?'<circle cx="15" cy="7" r="6" fill="'+h+'"/>':''}${i%2===0?'<rect x="8" y="11" width="27" height="25" rx="9" fill="'+h+'"/>':''}
    <path d="M5 47Q7 32 22 32q14 0 17 15" fill="${coat}"/><path fill="${face}" d="M18 29h8v7l-4 3-4-3Z"/><g fill="${face}"><circle cx="12" cy="23" r="3"/><circle cx="32" cy="23" r="3"/><rect x="11.5" y="9" width="21" height="24" rx="10"/></g><path d="${hair[i]}" fill="${h}"/>
    <path stroke="${h}" stroke-width="2" stroke-linecap="round" d="M18 22v1m8-1v1"/><path stroke="#9e5440" d="M20 27q2 2 4 0" fill="none"/><path stroke="#ee9778" d="M14 25h3m10 0h3" stroke-width="1.7"/>${i===3?'<path fill="none" stroke="#2e3b49" stroke-width="1.1" d="M13.5 20h7v5h-7z M23.5 20h7v5h-7z M20 22h4"/>':''}</svg>`;
  }
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  function panorama(){
    let seed=363;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    const r=(max)=>Math.floor(random()*max);
    const grove=(start,end,base,depth,shade)=>'<g fill="'+shade+'">'+repeat(Math.floor((end-start)/4),i=>{
      const x=start+4*i,y=base(x),h=depth*(.18+random()*.82);
      return `<path transform="translate(${x} ${y}) scale(${(h/20).toFixed(2)})" d="M-6 1l4-7-3 1 4-8-2 1 3-10 4 11-2-1 4 8-3-1 4 7Z"/>`;
    })+'</g>';
    const blooms=(cx,cy,width,height,n,colors)=>repeat(n,()=>{
      const a=random()*6.28, rad=Math.sqrt(random());
      return `<circle cx="${Math.round(cx+Math.cos(a)*width*rad)}" cy="${Math.round(cy+Math.sin(a)*height*rad)}" r="${1+r(5)}" fill="${colors[r(colors.length)]}"/>`;
    });
    const pink=['#f8b095','#f89981','#ffd8b6','#fff0cc','#ffcab0'];
    const tower=repeat(5,j=>{
      const y=54+j*23,w=26+j*4;
      return `<g transform="translate(1090 ${y})">
       <path d="M-${w-11} -2h${w*2-22}v27h-${w*2-22}Z" fill="#ba4230"/>
       <rect x="-${w-10}" width="${w*2-20}" y="2" height="16" fill="#78332d"/>
       ${repeat(5,k=>`<path d="M${((k-2)*(w-12)*.50)} 2v15" stroke="#ff9655" stroke-width="3"/>`)}
       <path d="M-${w-4} 15H${w-4} M-${w-3} 18H${w-3}" stroke="#d75434" stroke-width="2"/>
       <path d="M-${w} 0Q-10 -2 0 -14Q10 -2 ${w} 0l7-3-8 9H-${w-1}l-8-8Z" fill="#243e42"/>
       <path d="M-${w+6} -2Q-${w} 5 0 1Q${w} 5 ${w+6} -2" fill="none" stroke="#e2955f" stroke-width="1.6"/>
       <path d="M-${w-1} 7H${w-1}" stroke="#fb7540" stroke-width="3"/></g>`;
    });
    return `<svg class="scene" viewBox="0 0 1200 212" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#bedfdd"/><stop offset=".46" stop-color="#ffe6bf"/><stop offset="1" stop-color="#ffc08c"/></linearGradient>
      <linearGradient id="mist"><stop stop-color="#fcf3df"/><stop offset=".24" stop-color="#fcf3df" stop-opacity=".98"/><stop offset=".42" stop-color="#fcf3df" stop-opacity=".64"/><stop offset=".59" stop-color="#fcf3df" stop-opacity="0"/></linearGradient>
      <linearGradient id="lake" x2="0" y2="1"><stop stop-color="#ffdda6"/><stop offset=".5" stop-color="#9fc9bb"/><stop offset="1" stop-color="#67aaa7"/></linearGradient>
      <linearGradient id="side"><stop stop-color="#92b9b1"/><stop offset="1" stop-color="#39637a"/></linearGradient>
      <pattern id="paper" width="95" height="75" patternUnits="userSpaceOnUse">${repeat(400,()=>`<circle fill="${r(2)?'#fff':'#703514'}" opacity="0.12" cx="${r(95)}" cy="${r(75)}" r=".55"/>`)}</pattern>
    </defs>
    <path fill="url(#sky)" d="M0 0h1200v212H0z"/>
    <circle cx="722" cy="76" r="52" fill="#fa7f50"/>
    <path fill="#fff4d4" opacity=".86" d="M467 65h85q4-9 18-6 8-21 34-12 16-11 40 7h36l21 3H583l-5 5h80l-4 4H467ZM780 34h99l-16-3h-32q-12-9-29 0ZM974 49h105q-6-5-27-4c-12-6-24-11-37-5q-18-3-23 6Z M668 85h105v3H640Z"/>
    <path d="M255 68l81 11 65 15 34-4 55 13 74-18 67 20 51-5 85 14 124-31 66 14 62-6 59 22 62-3 65-23v92H222Z" fill="#b7c9bb"/>
    <path d="M617 137l105-31 71-30 50-26 25-19 13 2 9-2 10 4 38 27 58 27 104 37v20H595Z" fill="url(#side)"/>
    <path fill="#708f98" d="M873 38l-97 77 9-15-64 27 92-56-9 12Z M901 41l39 47-30-22 53 54-26-11-42-56Z"/>
    <path d="M761 90l56-27 26-14 24-19 14 2 9-2 10 4 38 27 46 23-51-18 8 10-27-14 6 9-27-24 12 25-17-13-9 18 1-24-19 16 10-19-45 34 12-16-25 13 8-11-24 12 9-11Z" fill="#fff8e9"/>
    <path fill="#b9d1d8" d="M888 32l10 4 30 22-22-10 8 11-20-16 3 12-9-12-7 9Z"/>
    <path d="M678 126l90-30 43-4 53-19-38 22 79-14-15 8 78-1 72 22 77 20-24 19H639Z" fill="#a5bcb1" opacity=".66"/>
    <path fill="#fff2cd" opacity=".69" d="M621 99h156l-10 4H599z M902 84h101l40 4H931z M739 115h204l-64 4H730Z"/>
    <path d="M0 122l210-7 105-12 86 18 47-14 91-8 82 24 68-15 81 24 37-4 94-26 51 2 57-15 41 13 95-21 55 21v51H0Z" fill="#71a099"/>
    <path d="M0 150h1200v62H0Z" fill="url(#lake)"/>
    ${repeat(75,()=>`<path d="M${540+r(500)} ${151+r(60)}h${5+r(60)}" stroke="${['#fce0b6','#fff7d0','#477c83'][r(3)]}" opacity=".${3+r(6)}"/>`)}
    <path fill="#407774" d="M0 149l220-28 133 23 171-30 75 9 112 17 70 12-781 5ZM843 149l114-17 78-22 63 4 77-27 25 3v68Z"/>
    ${grove(420,757,x=>Math.round(116+(x-420)*.1),17,'#407774')}
    ${grove(873,1200,x=>Math.round(149-(x-873)*.12),19,'#407774')}
    <path d="M1090 7v48" stroke="#334344" stroke-width="2"/><path d="M1090 20v22" stroke="#334344" stroke-width="9" stroke-dasharray="1 2"/>
    <circle cx="1090" cy="14" r="3" fill="#8d5230"/>${tower}
    <path fill="#255659" d="M841 209q45-11 85-18l40-18 97-19 62 2 75-18v74H840Z"/>
    ${grove(935,1200,x=>Math.round(200-(x-935)*.21),39,'#255659')}
    ${grove(1120,1200,x=>Math.round(181-(x-1120)*.45),66,'#193e47')}
    <path fill="#18464b" d="m1011 212 52-33 137-22v55Z"/>
    <path d="M337 186H831v6H337z" fill="#294651"/>
    ${repeat(7,i=>`<path fill="#395259" d="M${373+i*71} 190h56l-17 6-6 16h-11l-5-16Z"/>`)}
    <path fill="none" stroke="#325359" stroke-width="1" d="M441 153h432M443 161h413 M556 185v-38h12 M698 185v-38h12 M834 185v-38h12"/>
    ${repeat(3,i=>`<g transform="translate(${538+i*92} 163)"><rect rx="3" width="91" height="22" fill="#ca4832"/><rect y="2" width="91" height="13" fill="#ffdb8c"/><path stroke="#365762" stroke-width="3" d="M4 22h86"/>${repeat(9,j=>`<rect x="${3+j*10-Number(j===8)}" y="4" width="7" height="${j===0||j===7?15:8}" rx="1" fill="#2c4c57"/>`)}<path d="M4 1h80" stroke="#794638" stroke-width="2"/></g>`)}
    <path d="M812 165v19" stroke="#c5422f" stroke-width="3"/>
    <path fill="#204e51" d="M0 135l149 40 176-23 38 11 68-6 95 20 69 6 79 29H0Z"/>
    ${grove(235,635,x=>Math.round(153+(x-235)*.12),33,'#204e51')}
    ${blooms(525,200,96,34,290,pink)}${blooms(1036,188,52,20,127,pink)}${blooms(967,208,50,15,70,pink)}
    <path fill="#543b36" d="M1200 77l-38-36-20-28-38-13h13l41 15 42 34ZM1200 51l-36-21-38 1 3-4 37-3 34 17Z"/>
    ${blooms(1161,3,92,21,240,pink)}${blooms(1196,62,33,36,135,pink)}${blooms(1132,29,30,14,57,pink)}
    ${repeat(27,()=>`<path d="M${965+r(235)} ${r(152)}q-7 1-5 5q5 0 5-5" fill="#ffd6ba"/>`)}
    <path d="M0 0h1200v212H0Z" fill="url(#mist)"/>
    <path d="M0 0h1200v212H0Z" fill="url(#paper)"/>
    <path d="M625 37q7-1 11 5 4-8 12-9M602 51q5-2 9 3 3-6 9-5M674 26q4 0 7 4 1-5 7-6" fill="none" stroke="#415d59" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;
  }
  globalThis.Art={icon,logo,avatar,panorama};
})();
