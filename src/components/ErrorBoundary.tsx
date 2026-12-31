import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'حدث خطأ غير متوقع في التطبيق.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Unhandled UI Error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#070709] text-white flex items-center justify-center p-6"
        >
          <div className="max-w-lg w-full border border-[#D4AF37]/30 bg-[#0E0F13] p-8 text-center">
            <h1 className="font-display text-2xl font-bold text-[#D4AF37] mb-3">
              تعذر تحميل الصفحة
            </h1>
            <p className="text-[#C0C0C0] text-sm leading-relaxed mb-6">
              واجه النظام خطأ تقنياً أثناء العرض. يمكنك إعادة تحميل الصفحة للمتابعة.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#D4AF37] text-[#070709] font-bold text-sm hover:bg-[#E8C95F] transition-colors cursor-pointer"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
