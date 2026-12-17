//Dados da minha conta para fazer os uploads
const CLOUD_NAME = 'eqvhvywn';
const UPLOAD_PRESET = 'nimigram_images';

export const validateImageFile = (file) => {
    if (!file.type.startsWith('image/')) {
        return 'O ficheiro tem de ser uma imagem.';
    }

    if (file.size > 5 * 1024 * 1024) {
        return 'A imagem não pode ter mais de 5 MB.';
    }

    return '';
};

// Envia a imagem para o Cloudinary (upload não assinado) e devolve o URL final
export const uploadImage = async (file) => {

    // Tipo de dados do Cloudinary; FormData com o ficheiro e o nome do upload preset
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', UPLOAD_PRESET);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
        method: 'POST',
        body: formData
    });

    const data = await response.json();

    // Em caso de erro, o Cloudinary explica o motivo em data.error.message
    if (!response.ok) {
        throw new Error(data.error?.message ?? `Erro ${response.status} no upload`);
    }

    return data.secure_url;
};

// Pede ao Cloudinary uma versão quadrada e otimizada da foto
export const getAvatarUrl = (url) => {
    if (!url.includes('/upload/')) return url;

    return url.replace('/upload/', '/upload/c_fill,g_face,w_400,h_400,f_auto,q_auto/');
};

export const getContentImageUrl = (url) => {
    if (!url.includes('/upload/')) return url;
    return url.replace('/upload/', '/upload/c_limit,w_1200,f_auto,q_auto/');
};