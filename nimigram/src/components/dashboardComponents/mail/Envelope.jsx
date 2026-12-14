import {useId} from "react";
import "./envelope.css";

// Geometria do envelope
const FRONT = "M10.13.08H19l143 136.71h141.82L447.5.08h8.34c10.13-1.45 10.15 17.38 10.15 17.38v246s.6 10.98-5.8 17.37-17.36 5.8-17.36 5.8H23.17s-10.97.6-17.37-5.8C-.59 274.44.02 263.47.02 263.47V17.46S.02-1.37 10.13.08"
const FLAP = "M5.80389 5.80328C12.2001 -0.592944 23.1692 0.0155486 23.1692 0.0155486H442.831C442.831 0.0155486 453.8 -0.592948 460.196 5.80328L246.024 211.293C246.024 211.293 240.193 217.081 233 217.081C225.807 217.081 219.976 211.293 219.976 211.293L5.80389 5.80328Z";

// Linhas de dobra, do centro até aos cantos de baixo
const FOLD_LEFT = "M162.076 151.962L5.8038 286.542";
const FOLD_RIGHT = "M303.893 151.962L460.196 286.542";

// Selo da carta
const SEAL_BASE = "M270.38 203.72c-.65 7.55 3.95 17.05 0 25.7-3.96 8.66-12.51 9.44-17.48 12.22s-6.35 7.21-20.06 7.21-14.9-4.46-19.87-7.2c-4.96-2.76-10.02-1.79-14.62-9.68s-2.03-16.03-2.03-23.24c0-7.22-5.33-12.13-2.48-21.72s13.15-11.7 17.02-15.1S219.6 163 231.1 163s16.74 6.83 20.51 8.9 11.78 2.21 16.65 10.87c4.88 8.65 2.77 13.4 2.12 20.95";
const SEAL_RING = "M265.9 205.93a33.5 33.5 0 0 1-33.4 33.6 33.5 33.5 0 0 1-33.4-33.6 33.5 33.5 0 0 1 33.4-33.6 33.5 33.5 0 0 1 33.4 33.6";
const SEAL_INNER = "M262.86 206.02a30.36 30.36 0 0 1-30.27 30.46 30.36 30.36 0 0 1-30.26-30.46 30.36 30.36 0 0 1 30.26-30.46 30.36 30.36 0 0 1 30.27 30.46";

// O contorno é desenhado "por dentro": traço com o dobro da espessura visível, cortado pela própria forma
const INSIDE_STROKE = 14;
const LINE_STROKE = 6;

/*
  Props:
  - color: 'pink' | 'blue' | 'white' | 'red' (as cores vêm do CSS, na classe envelope-<cor>)
  - label: texto para leitores de ecrã
  - className: classes extra (para o tamanho, por exemplo)
  - opened: true | false (para decidir se o selo aparece ou não)
*/
function Envelope(props) {
    // IDs únicos por instância: com dezenas de envelopes na página, IDs repetidos fariam
    // os url(#...) apontar todos para o primeiro. O replace tira caracteres que o React põe no ID.
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
    const frontClip = `env-front-${uid}`;
    const flapClip = `env-flap-${uid}`;
    const sealBaseGrad = `env-seal-base-${uid}`;
    const sealRingGrad = `env-seal-ring-${uid}`;

    return(
        <svg
            className={`envelope envelope-${props.color}`.trim()}
            viewBox={'0 0 466 293'}
            xmlns={'http://www.w3.org/2000/svg'}
            role={'img'}>

            <defs>
                <clipPath id={frontClip}><path d={FRONT}/></clipPath>
                <clipPath id={flapClip}><path d={FLAP}/></clipPath>
                <radialGradient id={sealBaseGrad} cx={0} cy={0} r={1}
                                gradientTransform="matrix(0 42.9265 -39.5 0 232.5 205.93)"
                                gradientUnits="userSpaceOnUse">
                    <stop offset=".74" stopColor="#d01b02"/>
                    <stop offset="1" stopColor="#6a0e01"/>
                </radialGradient>
                <radialGradient id={sealRingGrad} cx={0} cy={0} r={1}
                                gradientTransform="matrix(0 33.5988 -33.4084 0 232.5 205.93)"
                                gradientUnits="userSpaceOnUse">
                    <stop offset=".88" stopColor="#6a0e01"/>
                    <stop offset=".96" stopColor="#cd1b02"/>
                    <stop offset="1" stopColor="#6a0e01"/>
                </radialGradient>
            </defs>

            {/* 3. Frente, com as linhas de dobra */}
            <path className={'env-front'} d={FRONT}/>
            <path className={'env-line'} d={FRONT} strokeWidth={INSIDE_STROKE} clipPath={`url(#${frontClip})`}/>
            <path className={'env-line'} d={FOLD_LEFT} strokeWidth={LINE_STROKE} clipPath={`url(#${frontClip})`}/>
            <path className={'env-line'} d={FOLD_RIGHT} strokeWidth={LINE_STROKE} clipPath={`url(#${frontClip})`}/>

            {/* 4. Aba */}
            <path className={'env-flap'} d={FLAP}/>
            <path className={'env-line'} d={FLAP} strokeWidth={INSIDE_STROKE} clipPath={`url(#${flapClip})`}/>

            {/* 5. Selo de cera*/}
            {props.opened === false &&
                <g className={'env-seal'}>
                    <path d={SEAL_BASE} fill={`url(#${sealBaseGrad})`}/>
                    <path d={SEAL_RING} fill={`url(#${sealRingGrad})`}/>
                    <path d={SEAL_INNER} fill={'#810'}/>
                </g>
            }
        </svg>
    );
}

export default Envelope;