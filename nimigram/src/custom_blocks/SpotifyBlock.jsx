import { createEmbedBlock } from "./oEmbedBlock.jsx";

export const createSpotifyBlock = createEmbedBlock({
    type: "spotify",
    label: "Spotify",
    icon: <span>♪</span>,
    oembedApi: "https://open.spotify.com/oembed",
    prefix: "https://open.spotify.com/embed/",
    height: 152, // o player do Spotify tem altura fixa
});