const ImageKit = require("imagekit");

let imagekit = null;
if (process.env.IMAGEKIT_PUBLIC_KEY && process.env.IMAGEKIT_PRIVATE_KEY && process.env.IMAGEKIT_URL_ENDPOINT) {
    try {
        imagekit = new ImageKit({
            publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
            privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
            urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT
        });
    } catch (err) {
        console.warn("ImageKit initialization warning:", err.message);
    }
}

async function uploadFile(fileBuffer, fileName) {
    if (!imagekit) {
        console.warn("ImageKit not initialized. Returning placeholder image.");
        return {
            url: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80"
        };
    }

    try {
        const result = await imagekit.upload({
            file: fileBuffer,
            fileName: fileName || `produce_${Date.now()}`
        });
        return result;
    } catch (error) {
        console.error("ImageKit upload error:", error);
        throw new Error(`Failed to upload image: ${error.message}`);
    }
}

module.exports = {
    uploadFile
};
