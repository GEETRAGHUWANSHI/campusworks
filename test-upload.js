/**
 * Test script to verify image upload is working
 * This tests the fallback data URL functionality
 */

async function testUpload() {
    try {
        // Create a simple test image (1x1 pixel PNG)
        const pngData = Buffer.from([
            0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52,
            0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53,
            0xDE, 0x00, 0x00, 0x00, 0x0C, 0x49, 0x44, 0x41, 0x54, 0x08, 0x99, 0x63, 0xF8, 0xCF, 0xC0, 0x00,
            0x00, 0x00, 0x03, 0x00, 0x01, 0x4B, 0x6E, 0x0B, 0x57, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E,
            0x44, 0xAE, 0x42, 0x60, 0x82
        ]);
        
        const blob = new Blob([pngData], { type: 'image/png' });
        const file = new File([blob], 'test.png', { type: 'image/png' });
        
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', 'campusworks/test');
        
        console.log('📤 Testing upload with test image...');
        
        const response = await fetch('http://localhost:3002/api/upload', {
            method: 'POST',
            body: formData,
            headers: {
                // Note: In a real test, we'd need authentication headers
                'Cookie': 'your-session-cookies-here'
            }
        });
        
        console.log('📥 Response status:', response.status);
        const data = await response.json();
        console.log('✅ Response:', data);
        
        if (data.url) {
            console.log('✅ SUCCESS: Image upload returned URL');
            console.log('URL starts with:', data.url.substring(0, 50) + '...');
            if (data.url.startsWith('data:')) {
                console.log('✅ Using fallback data URL (Cloudinary not configured)');
            } else if (data.url.includes('cloudinary')) {
                console.log('✅ Using Cloudinary URL (Cloudinary configured)');
            }
        } else {
            console.error('❌ FAILED: No URL in response');
        }
    } catch (error) {
        console.error('❌ Error:', error);
    }
}

// Note: This test requires proper authentication and should be run with Node.js
console.log('Test script created. Run with: node test-upload.js');
console.log('(Note: Requires proper auth setup for full testing)');
