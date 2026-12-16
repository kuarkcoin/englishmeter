import { ImageResponse } from 'next/og';

export const alt = 'EnglishMeter Android uygulaması — İngilizce kelime ve YDS testleri';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function AndroidShareImage() {
  return new ImageResponse(
    <div style={{
      display: 'flex', flexDirection: 'column', justifyContent: 'center', width: '100%', height: '100%',
      padding: 84, backgroundImage: 'linear-gradient(118deg, #0A1833 35%, #125861)', color: 'white',
    }}>
      <div style={{ display: 'flex', fontSize: 40, color: '#fcd34d' }}>Android uygulaması</div>
      <div style={{ display: 'flex', marginTop: 28, fontSize: 108, fontWeight: 700, letterSpacing: -4 }}>EnglishMeter</div>
      <div style={{ display: 'flex', fontSize: 108, fontWeight: 700, color: '#5eead4', letterSpacing: -4 }}>artık cebinde!</div>
      <div style={{ display: 'flex', marginTop: 40, fontSize: 38 }}>5.000 kelime · Gramer testleri · YDS denemeleri</div>
    </div>,
    size,
  );
}
