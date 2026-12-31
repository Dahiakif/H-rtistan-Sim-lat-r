import { useEffect, useState } from 'react';
import { Smartphone, X, Share } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handlePrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handlePrompt);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handlePrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return { isInstallable: Boolean(deferredPrompt), isInstalled, isIOS, install };
}

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        onClick={handleClick}
        className={`flex items-center justify-center gap-2 rounded-lg font-semibold transition cursor-pointer ${
          compact
            ? 'w-full px-3 py-2 bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/45 text-emerald-200 text-xs'
            : 'px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs border border-emerald-300/40 shadow-lg'
        }`}
      >
        <Smartphone className="w-4 h-4 shrink-0" />
        <span>Telefona Yükle (Uygulama)</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 pointer-events-auto">
          <div className="w-full max-w-sm rounded-xl bg-[#101622] border border-emerald-400/40 p-5 text-stone-100 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/pwa-192x192.png"
                  alt="Hırtistan Simülatör"
                  className="w-12 h-12 rounded-xl border border-white/20 shrink-0"
                />
                <div>
                  <h3 className="font-display font-bold text-base leading-tight">
                    Telefona Yükle
                  </h3>
                  <p className="text-[11px] text-stone-400">
                    {isIOS ? 'iPhone / iPad (Safari)' : 'Android / Chrome'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                aria-label="Kapat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2 text-xs text-stone-200 list-decimal list-inside leading-relaxed">
                <li>
                  Safari alt çubuğundaki <Share className="inline w-3.5 h-3.5 mx-0.5 text-sky-400" />{' '}
                  <strong>Paylaş</strong> simgesine dokun.
                </li>
                <li>
                  Aşağı kaydırıp <strong>Ana Ekrana Ekle</strong> seçeneğine bas.
                </li>
                <li>
                  Sağ üstteki <strong>Ekle</strong> tuşuna dokunarak oyunu uygulama gibi aç!
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2 text-xs text-stone-200 list-decimal list-inside leading-relaxed">
                <li>
                  Tarayıcının sağ üstündeki <strong>⋮ Menü</strong> simgesine dokun.
                </li>
                <li>
                  <strong>Uygulamayı yükle</strong> veya <strong>Ana ekrana ekle</strong> seçeneğini seç.
                </li>
                <li>
                  İstersen <strong>HTML Dosyası</strong> indirip telefonunda çevrimdışı da açabilirsin.
                </li>
              </ol>
            )}

            <button
              onClick={() => setShowGuide(false)}
              className="mt-4 w-full py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-semibold text-xs cursor-pointer"
            >
              Tamam
            </button>
          </div>
        </div>
      )}
    </>
  );
}
