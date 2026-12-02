import fs from 'fs/promises';
import path from 'path';

export function validarMagicBytesPDF(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 4) {
    return false;
  }
  return (
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46
  );
}

export async function guardarArchivoLocal(
  buffer: Buffer,
  filename: string
): Promise<string> {
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');

  await fs.mkdir(uploadsDir, { recursive: true });

  const cleanFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
  const uniqueFilename = `${Date.now()}-${cleanFilename}`;
  const filePath = path.join(uploadsDir, uniqueFilename);

  await fs.writeFile(filePath, buffer);

  return `/uploads/${uniqueFilename}`;
}

export async function eliminarArchivoLocal(fileUrl: string): Promise<void> {
  if (!fileUrl || !fileUrl.startsWith('/uploads/')) {
    return;
  }

  const filename = path.basename(fileUrl);
  const filePath = path.join(process.cwd(), 'public', 'uploads', filename);

  try {
    await fs.unlink(filePath);
  } catch (error: any) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
}
