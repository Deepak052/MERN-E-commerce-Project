import toast from 'react-hot-toast';

export const uploadFileToCloudinary = async (file) => {
  if (!file) return null;
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'shopsphere');
    
    // Using the user's Cloudinary Name: dqfjsggvu
    const res = await fetch('https://api.cloudinary.com/v1_1/dqfjsggvu/image/upload', {
      method: 'POST',
      body: formData,
    });
    
    if (res.ok) {
      const data = await res.json();
      if (data.secure_url) {
        return data.secure_url;
      }
    } else {
      const errData = await res.json().catch(() => ({}));
      console.error('Cloudinary API error:', errData);
      toast.error(`Cloudinary Error: ${errData.error?.message || 'Upload failed'}`);
    }
    return null;
  } catch (err) {
    console.error('Error uploading file to Cloudinary:', err);
    toast.error('Network error during Cloudinary upload');
    return null;
  }
};
