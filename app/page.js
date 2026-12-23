"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function Home() {
  const [questionsList, setQuestionsList] = useState([]);
  const [student, setStudent] = useState("");
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const answeredQuestionList = questionsList.filter(
    (item) => item.answered === true,
  );

  const notAnsweredQuestionList = questionsList.filter(
    (item) => item.answered === false,
  );

  const getQuestionsList = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API}/questions?answered`);

      if (!response.ok) {
        throw new Error("Асуултуудыг авахад алдаа гарлаа");
      }

      const questionsData = await response.json();
      setQuestionsList(questionsData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getQuestionsList();
  }, []);

  const handleStudentName = (event) => {
    setStudent(event.target.value);
  };

  const handleQuestion = (event) => {
    setQuestion(event.target.value);
  };

  const createQuestion = async () => {
    if (!student.trim() || !question.trim()) {
      alert("Нэр болон асуултаа оруулна уу!");
      return;
    }

    try {
      setSending(true);

      const response = await fetch(`${API}/questions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          student: student.trim(),
          question: question.trim(),
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        alert(error.error || "Асуулт нэмэгдсэнгүй");
        return;
      }

      setStudent("");
      setQuestion("");

      await getQuestionsList();
    } catch (error) {
      console.error(error);
      alert("Сервертэй холбогдоход алдаа гарлаа");
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-slate-50 to-blue-100 px-4 py-12">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-8">
          <h1 className="text-white text-3xl font-bold">📮 Асуултын самбар</h1>

          <p className="text-indigo-100 text-sm mt-2">
            Хичээлийн үеэр асуултаа энд бичээрэй
          </p>
        </div>

        <div className="p-6 sm:p-8">
          {/* Шинэ асуулт */}
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
            <h2 className="text-lg font-bold text-slate-800 mb-4">
              ✍️ Шинэ асуулт
            </h2>

            <input
              className="w-full h-12 text-slate-700 bg-white border border-slate-300 rounded-xl px-4 outline-none transition focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 placeholder:text-slate-400"
              onChange={handleStudentName}
              value={student}
              type="text"
              placeholder="Таны нэр"
            />

            <textarea
              className="w-full h-36 text-slate-700 bg-white mt-3 border border-slate-300 rounded-xl px-4 py-3 outline-none transition focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 placeholder:text-slate-400 resize-none"
              value={question}
              onChange={handleQuestion}
              placeholder="Асуултаа бичнэ үү..."
            />

            <button
              className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-all text-white rounded-xl mt-4 font-semibold shadow-md shadow-indigo-200"
              onClick={createQuestion}
              disabled={sending}
            >
              {sending ? "Илгээж байна..." : "🚀 Асуулт илгээх"}
            </button>
          </div>

          {/* Хариулаагүй асуултууд */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-800">
                Хариулаагүй асуултууд
              </h2>

              <span className="bg-amber-100 text-amber-700 text-sm font-bold px-3 py-1 rounded-full">
                {notAnsweredQuestionList.length}
              </span>
            </div>

            <div className="space-y-3">
              {loading ? (
                <p className="text-center text-slate-400 py-6">
                  Ачаалж байна...
                </p>
              ) : notAnsweredQuestionList.length === 0 ? (
                <p className="text-center text-slate-400 py-6">
                  Хариулаагүй асуулт алга байна.
                </p>
              ) : (
                notAnsweredQuestionList.map((item) => (
                  <Link
                    href={`/${item.id}`}
                    key={item.id}
                    className="block bg-white border border-slate-200 p-4 rounded-xl hover:border-indigo-300 hover:shadow-md transition-all"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                        👤
                      </div>

                      <p className="font-semibold text-slate-800">
                        {item.student}
                      </p>

                      <span className="ml-auto text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                        ⏳ Хүлээгдэж байна
                      </span>
                    </div>

                    <p className="text-slate-600 leading-relaxed">
                      {item.question}
                    </p>
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* Хариулсан асуултууд */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-800">
                Хариулсан асуултууд
              </h2>

              <span className="bg-emerald-100 text-emerald-700 text-sm font-bold px-3 py-1 rounded-full">
                {answeredQuestionList.length}
              </span>
            </div>

            <div className="space-y-3">
              {loading ? (
                <p className="text-center text-slate-400 py-6">
                  Ачаалж байна...
                </p>
              ) : answeredQuestionList.length === 0 ? (
                <p className="text-center text-slate-400 py-6">
                  Хариулсан асуулт алга байна.
                </p>
              ) : (
                answeredQuestionList.map((item) => (
                  <Link
                    href={`/${item.id}`}
                    key={item.id}
                    className="block bg-white border border-slate-200 p-4 rounded-xl hover:border-emerald-400 hover:shadow-md transition-all group"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                        👤
                      </div>

                      <p className="font-semibold text-slate-800">
                        {item.student}
                      </p>

                      <span className="ml-auto text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                        ✓ Хариулсан
                      </span>
                    </div>

                    <p className="text-slate-600 leading-relaxed">
                      {item.question}
                    </p>

                    <p className="text-sm text-indigo-600 font-medium mt-3 group-hover:translate-x-1 transition-transform">
                      Хариулт харах →
                    </p>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
