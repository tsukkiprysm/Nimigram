import { createEmbedBlock } from "./oEmbedBlock.jsx";

export const createYoutubeBlock = createEmbedBlock({
    type: "youtube",
    label: "YouTube",
    icon: <span>▶</span>,
    oembedApi: "https://www.youtube.com/oembed",
    prefix: "https://www.youtube.com/embed/",
});