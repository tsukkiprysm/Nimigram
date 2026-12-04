import {useId} from "react";
import "./envelope.css";

// Geometria do envelope (a mesma do teu SVG original, com 466 x 293)
const BACK = "M5.8038 5.80316C12.1974 -0.590669 23.1691 0.0154578 23.1691 0.0154578H442.831C442.831 0.0154578 453.803 -0.590669 460.196 5.80316C466.59 12.1968 465.985 23.1685 465.985 23.1685V269.177C465.985 269.177 466.59 280.149 460.196 286.542C453.802 292.936 442.831 292.332 442.831 292.332H23.1691C23.1691 292.332 12.1976 292.936 5.8038 286.542C-0.590224 280.149 0.0153589 269.177 0.0153589 269.177V23.1685C0.0153589 23.1685 -0.589638 12.1968 5.8038 5.80316Z";
const PAPER = "M39.6481 5.81732C45.0486 -0.575837 54.316 0.0302267 54.316 0.0302267H408.789C408.789 0.0302267 418.057 -0.575836 423.457 5.81732C428.858 12.2103 428.347 23.1808 428.347 23.1808V269.164C428.347 269.164 428.858 280.134 423.457 286.527C418.057 292.92 408.789 292.316 408.789 292.316H54.316C54.316 292.316 45.0488 292.92 39.6481 286.527C34.2473 280.134 34.7588 269.164 34.7588 269.164V23.1808C34.7588 23.1808 34.2478 12.2103 39.6481 5.81732Z";
const FRONT = "M10.1298 5.7884L162.076 151.962H303.893L455.84 5.7884C465.969 4.34129 465.985 23.1686 465.985 23.1686V269.177C465.985 269.177 466.59 280.149 460.196 286.542C453.802 292.936 442.831 292.332 442.831 292.332H23.1691C23.1691 292.332 12.1976 292.936 5.8038 286.542C-0.590227 280.149 0.0153592 269.177 0.0153592 269.177V23.1686C0.0153592 23.1686 0.0153595 4.34129 10.1298 5.7884Z";
const FLAP = "M5.80389 5.80328C12.2001 -0.592944 23.1692 0.0155486 23.1692 0.0155486H442.831C442.831 0.0155486 453.8 -0.592948 460.196 5.80328L246.024 211.293C246.024 211.293 240.193 217.081 233 217.081C225.807 217.081 219.976 211.293 219.976 211.293L5.80389 5.80328Z";

// Linhas de dobra, do centro até aos cantos de baixo
const FOLD_LEFT = "M162.076 151.962L5.8038 286.542";
const FOLD_RIGHT = "M303.893 151.962L460.196 286.542";

// O contorno é desenhado "por dentro": traço com o dobro da espessura visível, cortado pela própria forma
const INSIDE_STROKE = 5.78844;
const LINE_STROKE = 2.89422;

/*
  Props:
  - color: 'pink' | 'blue' | 'white' | 'red' (as cores vêm do CSS, na classe envelope-<cor>)
  - label: texto para leitores de ecrã
  - className: classes extra (para o tamanho, por exemplo)
*/
function Envelope(props) {
    // IDs únicos por instância: com dezenas de envelopes na página, IDs repetidos fariam
    // os url(#...) apontar todos para o primeiro. O replace tira caracteres que o React põe no ID.
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
    const backClip = `env-back-${uid}`;
    const paperClip = `env-paper-${uid}`;
    const frontClip = `env-front-${uid}`;
    const flapClip = `env-flap-${uid}`;

    return(
        <svg
            className={`envelope envelope-${props.color}`.trim()}
            viewBox={'0 0 466 293'}
            xmlns={'http://www.w3.org/2000/svg'}
            role={'img'}>

            <defs>
                <clipPath id={backClip}><path d={BACK}/></clipPath>
                <clipPath id={paperClip}><path d={PAPER}/></clipPath>
                <clipPath id={frontClip}><path d={FRONT}/></clipPath>
                <clipPath id={flapClip}><path d={FLAP}/></clipPath>
            </defs>

            {/* 1. Fundo do envelope */}
            <path className={'env-back'} d={BACK}/>
            <path className={'env-line'} d={BACK} strokeWidth={INSIDE_STROKE} clipPath={`url(#${backClip})`}/>

            {/* 2. Papel */}
            <path className={'env-paper'} d={PAPER}/>
            <path className={'env-line'} d={PAPER} strokeWidth={INSIDE_STROKE} clipPath={`url(#${paperClip})`}/>

            {/* 3. Frente, com as linhas de dobra */}
            <path className={'env-front'} d={FRONT}/>
            <path className={'env-line'} d={FRONT} strokeWidth={INSIDE_STROKE} clipPath={`url(#${frontClip})`}/>
            <path className={'env-line'} d={FOLD_LEFT} strokeWidth={LINE_STROKE} clipPath={`url(#${frontClip})`}/>
            <path className={'env-line'} d={FOLD_RIGHT} strokeWidth={LINE_STROKE} clipPath={`url(#${frontClip})`}/>

            {/* 4. Aba */}
            <path className={'env-flap'} d={FLAP}/>
            <path className={'env-line'} d={FLAP} strokeWidth={INSIDE_STROKE} clipPath={`url(#${flapClip})`}/>
        </svg>
    );
}

export default Envelope;