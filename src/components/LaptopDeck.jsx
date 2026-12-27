import React, { memo, useId } from 'react';

// Each row spans fifteen key units. The function row uses shorter caps.
const rows = [
    ['esc', '☀', '☼', '▥', '⌕', '♩', '☾', '◀◀', '▶', '▶▶', '◁', '◈', '◉', '●'],
    ['`', '1','2','3','4','5','6','7','8','9','0','-','=', ['delete', 2]],
    [['tab', 1.5], ...'QWERTYUIOP[]', ['\\', 1.5]],
    [['caps lock', 1.8], ..."ASDFGHJKL;'", ['return', 2.2]],
    [['shift', 2.3], ...'ZXCVBNM,./', ['shift', 2.7]],
    ['fn', 'ctrl', 'alt', ['⌘', 1.3], ['', 5.4], ['⌘', 1.3], 'alt', '◀', '▲ ▼', '▶'],
];

export default memo(function LaptopDeck() {
    const id = useId();
    const paint = name => 'url(#' + id + name + ')';
    return <svg className="deck-top" viewBox="0 0 1000 650" preserveAspectRatio="none" aria-hidden="true">
        <defs>
            <linearGradient id={id+'metal'} x2="1" y2=".4">
                <stop stopColor="#a9abad"/><stop offset=".19" stopColor="#75777b"/>
                <stop offset=".55" stopColor="#bfc2c4"/><stop offset=".88" stopColor="#898b8c"/>
                <stop offset="1" stopColor="#66686b"/>
            </linearGradient>
            <linearGradient id={id+'shade'} x2="0" y2="1">
                <stop stopColor="#060608" stopOpacity=".94"/><stop offset=".08" stopColor="#17191a" stopOpacity=".52"/>
                <stop offset=".45" stopColor="#27282d" stopOpacity=".04"/><stop offset="1" stopColor="#fff" stopOpacity=".09"/>
            </linearGradient>
            <linearGradient id={id+'keys'} x2=".18" y2="1">
                <stop stopColor="#393a3f"/><stop offset=".23" stopColor="#242529"/>
                <stop offset=".9" stopColor="#101114"/><stop offset="1" stopColor="#292a2f"/>
            </linearGradient>
            <pattern id={id+'grille'} width="4" height="4" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.3" fill="#191a1b"/>
            </pattern>
        </defs>
        <rect width="1000" height="650" rx="22" fill={paint('metal')}/>
        <rect x="70" y="36" width="860" height="346" rx="15" fill="#07080a" stroke="#494a4c" strokeWidth="4"/>
        {[16,945].map(x => <rect key={x} x={x} y="43" width="39" height="332" rx="5" fill={paint('grille')}/>)}
        {rows.map((row, i) => {
            let left = 76;
            return <g key={i} transform={'translate(0 '+(i === 0 ? 43 : 84 + (i - 1) * 59)+')'}>
                {row.map((key, j) => {
                    const [label, units] = Array.isArray(key) ? key : [key, 1];
                    const step = i === 0 ? 848 / row.length : 848 * units / 15;
                    const x = left;
                    left += step;
                    const width = step - 5, height = i === 0 ? 34 : 51;
                    return <g key={j} transform={'translate('+x+' 0)'}>
                        <rect y="2" width={width} height={height} rx="6" fill="#070707" stroke="#545557"/>
                        <rect width={width} height={height} rx="6" fill={paint('keys')} stroke="#707175" strokeWidth=".8"/>
                        <text x={width / 2} y={height / 2 + 5} fill="#f7f8fa" fontFamily="Arial, sans-serif"
                            fontSize={label.length > 1 ? 12 : 17} textAnchor="middle">{label}</text>
                    </g>;
                })}
            </g>;
        })}
        <rect x="294" y="399" width="412" height="225" rx="15" stroke="#e3e5e6" strokeWidth="2" fill="none"/>
        <rect x="294" y="397" width="412" height="225" rx="15" stroke="#454749" strokeWidth="2" fill="#32373c" fillOpacity=".09"/>
        <rect width="1000" height="650" rx="22" fill={paint('shade')} stroke="#e5e7ea" strokeWidth="2"/>
    </svg>;
});
