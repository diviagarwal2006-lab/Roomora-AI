
import { randomUUID } from 'node:crypto';
import { Client } from '@gradio/client';
import { supabase } from '../db/supabase.js';
import { config } from '../config.js';
import { AppError } from '../utils/response.js';

// Reuse the FLUX connection instead of reconnecting for every image.
let fluxClientPromise;

async function getFluxClient() {
  if (!fluxClientPromise) {
    fluxClientPromise = Client.connect(
  'black-forest-labs/FLUX.1-Kontext-Dev',
  {
  token: process.env.HF_TOKEN,
  }
);
  }

  try {
    return await fluxClientPromise;
   } catch (error) {
    console.error('Room image editing failed:', {
      message: error.message,
      status: error.status,
      code: error.code,
      details: error.details,
    });
console.log('Quota detected:', isQuotaError);
    const isQuotaError =
    /ZeroGPU|quota|exceeded.*limit/i.test(error.message || '');

    const userMessage = isQuotaError
      ? 'Image generation has reached its free usage limit. Please try again after the cooldown.'
      : 'Could not edit the room image. Please try again.';

    throw new AppError(
      502,
      isQuotaError ? 'IMAGE_QUOTA_EXCEEDED' : 'IMAGE_EDIT_FAILED',
      userMessage
    );
  }
}

export async function editRoomImage(room, photoIndex, instruction, modifications) {
  try {
    // 1. Get the original uploaded photo
    const photo = room.photos[photoIndex];

    const imageResponse = await fetch(photo.url);

    if (!imageResponse.ok) {
      throw new Error('Could not download the original room photo.');
    }

    const imageBuffer = Buffer.from(
      await imageResponse.arrayBuffer()
    );

    // 2. Prepare the editing prompt
    
    // 2. Prepare the editing prompt
    const existingFurniture = (room.analysis?.furniture ?? []).map(
      ({ id, type, color, position, sizeM }) => ({
        id,
        type,
        currentColor: color,
        position,
        sizeM,
      })
    );

    const furnitureAppearanceChanges = (
      modifications.updateFurniture ?? []
    ).map((change) => {
      const existing = existingFurniture.find(
        (item) => item.id === change.id
      );

      return existing
        ? {
            id: existing.id,
            furnitureType: existing.type,
            currentColor: existing.currentColor,
            newColor: change.color,
            newColorName: change.colorName,
            position: existing.position,
            sizeM: existing.sizeM,
          }
        : null;
    }).filter(Boolean);

    const prompt = `
You are an expert interior-design image editor.

Edit the supplied photograph of this actual room.

USER REQUEST:
${instruction}

STRUCTURED DESIGN CHANGES:
${JSON.stringify(modifications)}

EXISTING FURNITURE:
${JSON.stringify(existingFurniture)}

SPECIFIC EXISTING FURNITURE APPEARANCE CHANGES:
${JSON.stringify(furnitureAppearanceChanges)}

STRICT PRESERVATION RULES:
- Preserve the original room and camera viewpoint.
- Keep all existing furniture in its original position, size, shape and orientation.
- Preserve doors, windows, walls and architectural structure.
- Do not remove or rearrange existing furniture unless explicitly requested.
- Apply each requested furniture colour change only to its matching existing item.
- Identify furniture using its type, current colour and approximate position.
- Do not recolour other furniture of the same type.
- Do not change furniture dimensions, design or material unless explicitly requested.
- Only make the changes requested by the user.
- Do not invent a completely different room.
- Return a realistic edited photograph, not a 3D model or illustration.
- Make the requested changes clearly visible.
`;

    // 3. Connect to FLUX
    const client = await getFluxClient();

    // 4. Generate the edited image
    const result = await client.predict('/infer', {
      input_image: imageBuffer,
      prompt,
      seed: 0,
      randomize_seed: true,
      guidance_scale: 2.5,
      steps: 18,
    });

    // 5. Get the generated image URL
    const generatedImage = result.data?.[0];

    if (!generatedImage?.url) {
      throw new Error('FLUX did not return an image URL.');
    }

    // 6. Download the generated image
    const generatedResponse = await fetch(generatedImage.url);

    if (!generatedResponse.ok) {
      throw new Error('Could not download the FLUX-generated image.');
    }

    const generatedBuffer = Buffer.from(
      await generatedResponse.arrayBuffer()
    );

    const imageType =
      generatedResponse.headers.get('content-type') || 'image/webp';

    const extension = imageType.includes('png')
      ? 'png'
      : imageType.includes('jpeg')
        ? 'jpg'
        : 'webp';

    // 7. Upload the edited image to Supabase
    const filePath = `${room.id}/generated/${randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from(config.storageBucket)
      .upload(
        filePath,
        generatedBuffer,
        { contentType: imageType }
      );

    if (error) {
      throw error;
    }

    // 8. Return the public URL
    return supabase.storage
      .from(config.storageBucket)
      .getPublicUrl(filePath).data.publicUrl;

  } catch (error) {
    console.error('Room image editing failed:', {
      message: error.message,
      status: error.status,
      code: error.code,
      details: error.details,
      stack: error.stack,
    });

    throw new AppError(
      502,
      'IMAGE_EDIT_FAILED',
      'Could not edit the room image. Please try again.'
    );
  }
}
