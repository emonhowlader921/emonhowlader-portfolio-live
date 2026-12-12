import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, MoveHorizontal } from 'lucide-react';

type CursorVariant = 'default' | 'pointer' | 'footer' | 'flip' | 'view' | 'drag' | 'read';

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(false);
  const [variant, setVariant] = useState<CursorVariant>('default');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isFinePointer =
      window.matchMedia('(pointer: fine)').matches &&
      window.matchMedia('(hover: hover)').matches &&
      window.innerWidth >= 1024;
    if (!isFinePointer) return;

    document.body.classList.add('custom-cursor-active');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let rafId = 0;

    const show = () => {
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
    };

    const hide = () => {
      if (visibleRef.current) {
        visibleRef.current = false;
        setVisible(false);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        hide();
        return;
      }
      mouseX = e.clientX;
      mouseY = e.clientY;
      show();

      const target = e.target as HTMLElement | null;
      if (target) {
        const flipEl = target.closest('[data-cursor="flip"]');
        const dragEl = target.closest('[data-cursor="drag"]');
        const viewEl = target.closest('[data-cursor="view"]');
        const readEl = target.closest('[data-cursor="read"]');
        const footerEl = target.closest('[data-cursor="footer"]');
        const interactiveEl = target.closest(
          'a, button, [role="button"], input, select, textarea'
        );

        if (flipEl) {
          setVariant('flip');
        } else if (dragEl) {
          setVariant('drag');
        } else if (viewEl) {
          setVariant('view');
        } else if (readEl) {
          setVariant('read');
        } else if (footerEl) {
          setVariant('footer');
        } else if (interactiveEl) {
          setVariant('pointer');
        } else {
          setVariant('default');
        }
      }
    };

    const onTouchStart = () => hide();

    const tick = () => {
      ringX += (mouseX - ringX) * 0.22;
      ringY += (mouseY - ringY) * 0.22;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('mouseleave', hide);
    document.addEventListener('mouseenter', show);
    rafId = requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('mouseleave', hide);
      document.removeEventListener('mouseenter', show);
    };
  }, []);

  const hideDot =
    variant === 'flip' ||
    variant === 'footer' ||
    variant === 'view' ||
    variant === 'drag' ||
    variant === 'read';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[9999] hidden lg:block transition-opacity duration-150 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Crisp center dot */}
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 rounded-full bg-white shadow-[0_0_10px_rgba(56,189,248,0.95)] transition-opacity duration-150 ${
          hideDot ? 'h-1.5 w-1.5 opacity-0' : 'h-2 w-2 opacity-100'
        }`}
      />

      {/* Ring & contextual lenses (VIEW / DRAG / FLIP / READ) */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 flex items-center justify-center rounded-full transition-[width,height,background-color,border-color] duration-200 ease-out ${
          variant === 'view'
            ? 'h-24 w-24 bg-gradient-to-br from-[#2563EB] to-[#06B6D4] border-2 border-white/85 shadow-[0_0_36px_rgba(56,189,248,0.65)]'
            : variant === 'read'
              ? 'h-20 w-20 bg-[#0D2550]/95 border-2 border-[#38BDF8] shadow-[0_0_28px_rgba(56,189,248,0.5)]'
              : variant === 'drag'
                ? 'h-20 w-20 bg-[#0A224E]/95 border-2 border-[#38BDF8] shadow-[0_0_28px_rgba(56,189,248,0.45)]'
                : variant === 'flip'
                  ? 'h-20 w-20 bg-[#2563EB] border-2 border-[#7DD3FC] shadow-[0_0_28px_rgba(34,211,238,0.5)]'
                  : variant === 'footer'
                    ? 'h-16 w-16 bg-[#38BDF8]/25 border-2 border-[#7DD3FC]'
                    : variant === 'pointer'
                      ? 'h-12 w-12 border-2 border-[#22D3EE] bg-[#22D3EE]/18 shadow-[0_0_20px_rgba(34,211,238,0.4)]'
                      : 'h-9 w-9 border-2 border-[#7DD3FC]/90 bg-[#0EA5E9]/10 shadow-[0_0_14px_rgba(56,189,248,0.3)]'
        }`}
      >
        {variant === 'view' && (
          <span className="inline-flex items-center gap-1 font-mono text-xs font-bold tracking-widest text-white">
            <span>VIEW</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        )}
        {variant === 'read' && (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold tracking-widest text-[#7DD3FC]">
            <BookOpen className="h-3.5 w-3.5" />
            <span>READ</span>
          </span>
        )}
        {variant === 'drag' && (
          <span className="inline-flex flex-col items-center gap-0.5 font-mono text-[10px] font-bold tracking-widest text-[#7DD3FC]">
            <MoveHorizontal className="h-3.5 w-3.5" />
            <span>DRAG</span>
          </span>
        )}
        {variant === 'flip' && (
          <span className="font-mono text-[11px] font-bold tracking-widest text-white">
            FLIP
          </span>
        )}
      </div>
    </div>
  );
}
