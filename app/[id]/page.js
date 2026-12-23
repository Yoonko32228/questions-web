"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function Home() {
  const params = useParams();
  const id = params.id;

  const [author, setAuthor] = useState("");
  const [answer, setAnswer] = useState("");
  const [question, setQuestion] = useState(null);
  const [answered, setAnswered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const getQuestion = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API}/questions/${id}`);

      if (!response.ok) {
        throw new Error("Асуулт авахад алдаа гарлаа");
      }

      const data = await response.json();
      setQuestion(data);
    } catch (error) {
      console.error(error);
    }
  };

  const getAnsweredQuestionList = async () => {
    try {
      const response = await fetch(`${API}/questions/${id}/answers`);

      if (!response.ok) {
        throw new Error("Хариултуудыг авахад алдаа гарлаа");
      }

      const data = await response.json();
      setAnswered(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      getQuestion();
      getAnsweredQuestionList();
    }
  }, [id]);

  const handleAuthor = (event) => {
    setAuthor(event.target.value);
  };

  const handleAnswer = (event) => {
    setAnswer(event.target.value);
  };

  const createAnswer = async () => {
    if (!author.trim() || !answer.trim()) {
      alert("Нэр болон хариултаа бүрэн оруулна уу!");
      return;
    }

    try {
      setSending(true);

      const response = await fetch(`${API}/questions/${id}/answers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          answer: answer.trim(),
          author: author.trim(),
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        alert(error.error || "Хариулт нэмэгдсэнгүй");
        return;
      }

      setAnswer("");
      setAuthor("");

      await Promise.all([getQuestion(), getAnsweredQuestionList()]);
    } catch (error) {
      console.error(error);
      alert("Алдаа гарлаа. Дахин оролдоно уу.");
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-slate-50 to-blue-100 px-4 py-10">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        {/* Буцах товч */}
        <div className="px-6 py-5 border-b border-slate-200">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-indigo-600 font-semibold hover:text-indigo-800 transition"
          >
            ← Бүх асуулт
          </Link>
        </div>

        <div className="p-6">
          {/* Асуултын мэдээлэл */}
          {question && (
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5 mb-8">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-indigo-500 font-bold">АСУУЛТ</p>

                {question.answered === true ? (
                  <span className="text-sm font-semibold text-emerald-600 bg-emerald-100 px-3 py-1 rounded-full">
                    ✅ Хариулсан
                  </span>
                ) : (
                  <span className="text-sm font-semibold text-amber-600 bg-amber-100 px-3 py-1 rounded-full">
                    ⏳ Хариулт хүлээж байна
                  </span>
                )}
              </div>

              <h1 className="text-xl font-bold text-slate-800">
                {question.question}
              </h1>

              <p className="text-sm text-slate-500 mt-3">
                Асуулт оруулсан: {question.student}
              </p>
            </div>
          )}

          {!question && !loading && (
            <p className="text-center text-slate-400 py-5">
              Асуултын мэдээлэл олдсонгүй.
            </p>
          )}

          {/* Хариултын жагсаалт */}
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-slate-800">Хариултууд</h2>

            <span className="text-sm text-indigo-600 font-semibold">
              {answered.length} хариулт
            </span>
          </div>

          <div className="space-y-4">
            {loading ? (
              <p className="text-center text-slate-400 py-10">Уншиж байна...</p>
            ) : answered.length > 0 ? (
              answered.map((item) => (
                <div
                  key={item.answerId}
                  className="border border-slate-200 rounded-xl p-5 hover:shadow-md hover:border-indigo-200 transition"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 shrink-0 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                      {item.author?.charAt(0)?.toUpperCase() || "?"}
                    </div>

                    <span className="font-semibold text-slate-700">
                      {item.author}
                    </span>
                  </div>

                  <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                    {item.answer || "Хариулт оруулаагүй байна."}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-center text-slate-400 py-10">
                Хариулт одоогоор байхгүй байна.
              </p>
            )}
          </div>
        </div>

        {/* Хариулт бичих хэсэг */}
        {question && question.answered === false && (
          <div className="border-t border-slate-200 bg-slate-50 p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-5">
              Хариулт бичих
            </h2>

            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Таны нэр
                </label>

                <input
                  value={author}
                  onChange={handleAuthor}
                  type="text"
                  placeholder="Нэрээ оруулна уу"
                  className="w-full h-11 px-4 rounded-lg border border-slate-300 bg-white text-slate-800 outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Таны хариулт
                </label>

                <textarea
                  value={answer}
                  onChange={handleAnswer}
                  rows={4}
                  placeholder="Хариултаа энд бичнэ үү..."
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-800 outline-none resize-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition"
                />
              </div>

              <button
                onClick={createAnswer}
                disabled={sending}
                className="w-full bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] disabled:bg-indigo-300 text-white font-semibold py-3 rounded-lg shadow-md transition"
              >
                {sending ? "Илгээж байна..." : "Хариулах"}
              </button>
            </div>
          </div>
        )}

        {/* Аль хэдийн хариулсан үед */}
        {question?.answered === true && (
          <div className="border-t border-slate-200 bg-emerald-50 p-6 text-center">
            <p className="text-emerald-700 font-semibold">
              ✅ Энэ асуултад аль хэдийн хариулсан байна.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
