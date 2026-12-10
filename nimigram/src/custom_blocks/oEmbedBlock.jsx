import { defaultProps } from "@blocknote/core";
import { createReactBlockSpec, ResizableFileBlockWrapper } from "@blocknote/react";
import { useEffect, useState } from "react";

function Frame ({block, height}) {
    return(
        <iframe
            src={block.props.embedSrc}
            width={block.props.previewWidth || 500}
            allow={"encrypted-media"}
            style={{
                maxWidth: '100%',
                border: 0,
                display: 'block',
                ...(height ? {height} : { height: "auto", aspectRatio: "16 / 9" })
            }}
        />
    );
}

//pergunta ao oEmbed quando o link muda e mostra o player
function Preview({block, editor, oembedApi, prefix, height}) {
    const {url, embedSrc, fetchedUrl} = block.props;
    const [erro, setError] = useState(null);

    useEffect(() => {
        //só pergunta se estamos a escrever a carta
        if (!url || url === fetchedUrl || !editor.isEditable) return;

        let cancelled = false;
        setError(null);

        fetch(oembedApi + "?format=json&url=" + encodeURIComponent(url))
            .then((response) => {
                if (!response.ok) throw new Error();
                return response.json();
            })
            .then((dados) => {
                //retirar o endereço do iframe do html q o oEmbed devolve
                const doc = new DOMParser().parseFromString(dados.html, 'text/html');
                const src = doc.querySelector('iframe')?.src;

                //checa se o url é do spotify ou do youtube
                if (!src || !src.startsWith(prefix)) throw new Error();

                if(!cancelled){
                    editor.updateBlock(block.id, {props: {embedSrc: src, fetchedUrl: url}});
                }
            })
            .catch((error) => {
                if(!cancelled) setError(error);
            });
        return () => {
            cancelled = true;
        };
    }, [url, fetchedUrl]);

    if (url !== fetchedUrl) {
        return <p>{erro? "Não foi possível carregar esse link." : "Carregando..."}</p>
    }
    if (!embedSrc.startsWith(prefix)) return <p>Link inválido</p>;

    return <Frame block={block} height={height}/>;
}

export function createEmbedBlock({type, label, icon, oembedApi, prefix, height}) {
    return createReactBlockSpec(
        {
            type,
            propSchema: {
                textAlignment: defaultProps.textAlignment,
                backgroundColor: defaultProps.backgroundColor,
                name: { default: "" },
                url: { default: "" },
                caption: { default: "" },
                showPreview: { default: true },
                previewWidth: { default: undefined, type: "number" },
                embedSrc: { default: "" },   // endereço do iframe (vem do oEmbed)
                fetchedUrl: { default: "" }, // link usado para obter o embedSrc
            },
            content: "none",
            meta: { fileBlockAccept: ["*/*"] },
        },
        {
            render: (props) => (
                <ResizableFileBlockWrapper
                    {...props}
                    buttonText={"Adicionar " + label}
                    buttonIcon={icon}
                >
                    <Preview
                        block={props.block}
                        editor={props.editor}
                        oembedApi={oembedApi}
                        prefix={prefix}
                        height={height}
                    />
                </ResizableFileBlockWrapper>
            ),

            // como o bloco fica no HTML guardado
            toExternalHTML: ({ block }) => {
                if (!block.props.embedSrc.startsWith(prefix)) {
                    return <p>{block.props.url}</p>;
                }
                return <Frame block={block} height={height} />;
            },

            // como o HTML volta a ser um bloco
            parse: (element) => {
                if (element.tagName !== "IFRAME") return;
                const src = element.getAttribute("src");
                if (!src || !src.startsWith(prefix)) return;

                return {
                    url: src,
                    embedSrc: src,
                    fetchedUrl: src, // já temos o endereço, não é preciso perguntar outra vez
                    previewWidth: parseInt(element.getAttribute("width")) || undefined,
                };
            },
        }
    )
}