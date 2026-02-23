import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { generateDocument } from '../services/gemini';
import { cn } from '../lib/utils';
import { Loader2, FileText, Send, AlertCircle, Copy, Check, Info } from 'lucide-react';

export default function DocumentGenerator() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Form state for structured input
  const [formMode, setFormMode] = useState(true);
  const [formData, setFormData] = useState({
    type: '',
    title: '',
    issuer: '',
    content: '',
    signer: '',
    legalBases: '',
    recipients: ''
  });

  const handleGenerate = async () => {
    if (formMode) {
      const missingFields = [];
      if (!formData.type) missingFields.push("Loại văn bản");
      if (!formData.title) missingFields.push("Trích yếu");
      if (!formData.issuer) missingFields.push("Cơ quan ban hành");
      if (!formData.content) missingFields.push("Nội dung chính");

      if (missingFields.length > 0) {
        setError(`Vui lòng điền các thông tin bắt buộc: ${missingFields.join(', ')}.`);
        return;
      }
    } else if (!input.trim()) {
      setError("Vui lòng nhập yêu cầu.");
      return;
    }

    setLoading(true);
    setError(null);
    setOutput('');

    try {
      const prompt = formMode 
        ? `Soạn thảo văn bản hành chính với các thông tin chi tiết sau:
- Loại văn bản: ${formData.type}
- Trích yếu (Về việc): ${formData.title}
- Cơ quan ban hành: ${formData.issuer}
- Nội dung chính: ${formData.content}
- Người ký (nếu có): ${formData.signer || 'Tự xác định theo thẩm quyền'}
- Căn cứ pháp lý: ${formData.legalBases || 'Hãy tự đề xuất các văn bản luật hiện hành phù hợp nhất (lưu ý kiểm tra hiệu lực)'}
- Nơi nhận: ${formData.recipients || 'Đề xuất nơi nhận phù hợp theo quy định'}`
        : input;

      const result = await generateDocument(prompt);
      setOutput(result || '');
    } catch (err) {
      console.error(err);
      setError("Đã có lỗi xảy ra khi kết nối với AI. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-8rem)]">
      {/* Input Section */}
      <div className="flex flex-col gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200 overflow-y-auto">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            Nhập thông tin
          </h2>
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setFormMode(true)}
              className={cn(
                "px-3 py-1 text-sm font-medium rounded-md transition-all",
                formMode ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              Biểu mẫu
            </button>
            <button
              onClick={() => setFormMode(false)}
              className={cn(
                "px-3 py-1 text-sm font-medium rounded-md transition-all",
                !formMode ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              Tự do
            </button>
          </div>
        </div>

        {formMode ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Loại văn bản <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  placeholder="VD: Quyết định, Tờ trình..."
                  className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Cơ quan ban hành <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  placeholder="VD: UBND Thành phố..."
                  className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
                  value={formData.issuer}
                  onChange={(e) => setFormData({...formData, issuer: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Trích yếu (Về việc) <span className="text-red-500">*</span></label>
              <input
                type="text"
                placeholder="VD: Về việc thành lập tổ công tác..."
                className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nội dung chính <span className="text-red-500">*</span></label>
              <textarea
                placeholder="Mô tả chi tiết nội dung, các điều khoản, yêu cầu cần có trong văn bản..."
                className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all min-h-[120px]"
                value={formData.content}
                onChange={(e) => setFormData({...formData, content: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Căn cứ pháp lý
                <span className="ml-2 text-xs text-slate-500 font-normal">(Để trống để AI tự gợi ý)</span>
              </label>
              <textarea
                placeholder="Nhập các luật, nghị định, thông tư làm căn cứ (nếu có)..."
                className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all min-h-[80px]"
                value={formData.legalBases}
                onChange={(e) => setFormData({...formData, legalBases: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Người ký</label>
                <input
                  type="text"
                  placeholder="VD: Chủ tịch Nguyễn Văn A..."
                  className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
                  value={formData.signer}
                  onChange={(e) => setFormData({...formData, signer: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nơi nhận</label>
                <input
                  type="text"
                  placeholder="VD: Các phòng ban, Lưu VT..."
                  className="w-full px-4 py-2 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
                  value={formData.recipients}
                  onChange={(e) => setFormData({...formData, recipients: e.target.value})}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            <div className="bg-blue-50 text-blue-700 p-3 rounded-lg text-sm mb-3 flex items-start gap-2">
              <Info className="w-4 h-4 mt-0.5 shrink-0" />
              <p>Mô tả tự do yêu cầu của bạn. Ví dụ: "Soạn quyết định khen thưởng cho nhân viên xuất sắc năm 2024 của Công ty X, người ký là Giám đốc."</p>
            </div>
            <textarea
              className="w-full flex-1 p-4 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all resize-none font-sans"
              placeholder="Nhập yêu cầu soạn thảo của bạn tại đây..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg text-sm animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="mt-6 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Đang soạn thảo...
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              Soạn thảo văn bản
            </>
          )}
        </button>
      </div>

      {/* Output Section */}
      <div className="flex flex-col bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden h-full shadow-inner">
        <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-white shadow-sm z-10">
          <h2 className="font-semibold text-slate-700 flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Xem trước văn bản
          </h2>
          {output && (
            <button
              onClick={copyToClipboard}
              className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors bg-slate-100 hover:bg-indigo-50 px-3 py-1.5 rounded-lg"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Đã sao chép' : 'Sao chép'}
            </button>
          )}
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-100">
          {output ? (
            <div className="bg-white shadow-lg p-8 md:p-12 min-h-[29.7cm] mx-auto max-w-[21cm] rounded-sm">
              <div className="prose prose-slate max-w-none font-serif prose-p:leading-relaxed prose-headings:font-serif prose-headings:text-slate-900">
                 <ReactMarkdown 
                  remarkPlugins={[remarkGfm]}
                  components={{
                    table: ({node, ...props}) => (
                      <div className="overflow-x-auto mb-8">
                        <table className="w-full border-collapse" {...props} />
                      </div>
                    ),
                    td: ({node, ...props}) => (
                      <td className="align-top p-2 border-none text-slate-800" {...props} />
                    ),
                    th: ({node, ...props}) => (
                      <th className="align-top p-2 border-none font-bold text-slate-900" {...props} />
                    ),
                    p: ({node, ...props}) => (
                      <p className="mb-4 text-justify text-slate-800 leading-7" {...props} />
                    ),
                    ul: ({node, ...props}) => (
                      <ul className="list-disc pl-6 mb-4 text-slate-800" {...props} />
                    ),
                    ol: ({node, ...props}) => (
                      <ol className="list-decimal pl-6 mb-4 text-slate-800" {...props} />
                    ),
                    strong: ({node, ...props}) => (
                      <strong className="font-bold text-slate-900" {...props} />
                    )
                  }}
                >
                  {output}
                </ReactMarkdown>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <div className="w-20 h-20 bg-slate-200 rounded-full flex items-center justify-center mb-4">
                <FileText className="w-10 h-10 text-slate-400" />
              </div>
              <p className="text-lg font-medium text-slate-500">Chưa có nội dung</p>
              <p className="text-sm text-slate-400 mt-2">Điền thông tin và nhấn "Soạn thảo văn bản" để bắt đầu</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
