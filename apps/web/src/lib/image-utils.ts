import imageCompression from 'browser-image-compression';

export const convertToWebP = async (file: File, quality = 0.8): Promise<File> => {
  if (!file.type.startsWith('image/')) {
    throw new Error('File is not an image');
  }

  if (file.type === 'image/webp') {
    return file;
  }

  try {
    const options = {
      maxSizeMB: 0.3,
      useWebWorker: true,
      fileType: 'image/webp' as string,
      initialQuality: quality,
    };

    const compressedFile = await imageCompression(file, options);

    const originalName = file.name;
    const newName = originalName.substring(0, originalName.lastIndexOf('.')) + '.webp';

    return new File([compressedFile], newName, {
      type: 'image/webp',
      lastModified: Date.now(),
    });
  } catch (error) {
    console.error('Image compression failed:', error);
    throw new Error('Failed to convert image to WebP');
  }
};
