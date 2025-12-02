import React, { useState, useRef, useEffect } from "react";

export default function Dictionary() {
  const [query, setQuery] = useState("");
  const [wordData, setWordData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [emptyError, setEmptyError] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [font, setFont] = useState("sans");
  const [isDark, setIsDark] = useState(() => {
    try {
      return localStorage.getItem("dark-mode") === "true";
    } catch {
      return false;
    }
  });

  const audioRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem("dark-mode", isDark ? "true" : "false");
    } catch {}
  }, [isDark]);

  let fontClass = "font-sans";
  if (font === "serif") {
    fontClass = "font-serif";
  }
  if (font === "mono") {
    fontClass = "font-mono";
  }

  function getAudio(entry) {
    return entry?.phonetics?.find((p) => p.audio)?.audio || "";
  }

  function playAudio() {
    const src = getAudio(wordData);
    if (!src) return;

    audioRef.current.src = src;
    audioRef.current.play();
  }

  function fetchWord(word) {
    if (!word) {
      return;
    }

    setLoading(true);
    setNotFound(false);
    setWordData(null);

    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`)
      .then(function (res) {
        if (!res.ok) {
          if (res.status === 404) {
            setNotFound(true);
          } else {
            setNotFound(true);
          }
        }
        return res.json();
      })
      .then(function (data) {
        if (!data) {
          setNotFound(true);
          return;
        }

        let entry = null;
        if (Array.isArray(data) && data.length > 0) {
          entry = data[0];
        } else if (!Array.isArray(data)) {
          entry = data;
        }

        if (!entry) {
          setNotFound(true);
          return;
        }

        setWordData(entry);
        setNotFound(false);

        let audioUrl = getAudio(entry);
        if (audioRef.current) {
          audioRef.current.src = audioUrl;
        }
      })
      .finally(function () {
        setLoading(false);
      });
  }

  function handleSubmit(e) {
    e.preventDefault();
    let trimmed = query.trim();
    if (!trimmed) {
      setEmptyError(true);
      setWordData(null);
      setNotFound(false);
      return;
    }
    setEmptyError(false);
    fetchWord(trimmed);
  }

  function handleSinonimClick(synonym) {
    if (!synonym) {
      return;
    }
    setQuery(synonym);
    fetchWord(synonym);
  }

  const mode = (light, dark) => (isDark ? dark : light);

  let inputClass =
    "w-full rounded-xl px-4 py-3 text-sm placeholder-[#757575] border border-transparent " +
    (emptyError
      ? `bg-red-50 ${mode("border-red-600", "border-red-600")} ${
          isDark ? "bg-[#3b1f1f]" : ""
        }`
      : `${mode(
          "bg-gray-50",
          "bg-[#121216] text-white placeholder-[#a8a8a8]"
        )}`);

  return (
    <div>
      <div
        className={`min-h-screen ${mode(
          "bg-white text-gray-900",
          "bg-[#0b0b0b] text-white"
        )}`}
      >
        <div className="flex justify-center py-12 px-6">
          <div className={"w-full max-w-3xl p-10 " + fontClass}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded flex items-center justify-center ${mode(
                    "bg-gray-100",
                    "bg-[#161616]"
                  )}`}
                >
                  <img src="./book.svg" alt="book" />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <select
                  value={font}
                  onChange={function (e) {
                    setFont(e.target.value);
                  }}
                  className={`px-2 py-1 border rounded ${mode(
                    "bg-white text-gray-900",
                    "bg-[#0f0f0f] text-white"
                  )}`}
                >
                  <option value="sans">Sans Serif</option>
                  <option value="serif">Serif</option>
                  <option value="mono">Mono</option>
                </select>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={isDark}
                    onChange={() => setIsDark((s) => !s)}
                    aria-label="Toggle dark mode"
                  />
                  <div
                    className={`w-12 h-6 rounded-full transition ${
                      isDark ? "bg-[#a445ed]" : "bg-gray-300"
                    }`}
                  ></div>
                  <div
                    className={`absolute left-1 top-1 w-4 h-4 rounded-full transition transform ${
                      isDark ? "translate-x-5" : ""
                    } bg-white`}
                  ></div>
                </label>

                <button>
                  <img src="./mode.svg" alt="mode" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mb-8">
              <div className="relative">
                <input
                  value={query}
                  onChange={function (e) {
                    setQuery(e.target.value);
                    if (e.target.value.trim()) {
                      setEmptyError(false);
                    }
                  }}
                  placeholder="Search for any word..."
                  className={inputClass}
                />

                <button
                  type="submit"
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <img src="./search.svg" alt="" />
                </button>
              </div>

              {emptyError && (
                <p className="mt-2 text-sm text-red-600">
                  Whoops, can't be empty...
                </p>
              )}
            </form>

            {loading && (
              <div
                className={`text-sm ${mode(
                  "text-[#757575]",
                  "text-[#9a9a9a]"
                )}`}
              >
                Loading...
              </div>
            )}

            {notFound && !loading && (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="text-6xl mb-6">☹️</div>
                <h2 className="text-lg font-semibold mb-2">
                  No Definitions Found
                </h2>
                <p
                  className={`text-sm ${mode(
                    "text-[#757575]",
                    "text-[#9a9a9a]"
                  )} max-w-md text-center`}
                >
                  Sorry pal, we couldn't find definitions for this word.
                </p>
              </div>
            )}

            {wordData && !loading && (
              <div>
                <div className="flex items-start gap-6 mb-8">
                  <div className="flex-1">
                    <h1 className="text-4xl font-extrabold">{wordData.word}</h1>
                    {wordData.phonetic && (
                      <div className="mt-2 italic" style={{ color: "#a445ed" }}>
                        {wordData.phonetic}
                      </div>
                    )}
                  </div>

                  <div>
                    <button
                      onClick={playAudio}
                      className={`w-12 h-12 rounded-full flex items-center justify-center ${mode(
                        "bg-purple-50",
                        "bg-[#221b2b]"
                      )}`}
                    >
                      <img src="./play.svg" alt="play" />
                    </button>
                    <audio ref={audioRef} src={getAudio(wordData)} />
                  </div>
                </div>

                {wordData.meanings &&
                  wordData.meanings.length > 0 &&
                  wordData.meanings.map(function (meaning, meaningIndex) {
                    return (
                      <section key={meaningIndex} className="mb-8">
                        <h3 className="font-semibold mb-4">
                          {meaning.partOfSpeech}
                        </h3>
                        <p
                          className={`text-sm ${mode(
                            "text-[#757575]",
                            "text-[#9a9a9a]"
                          )}`}
                        >
                          Meaning
                        </p>
                        <ul className="list-disc pl-5 space-y-3">
                          {meaning.definitions &&
                            meaning.definitions.length > 0 &&
                            meaning.definitions.map(function (
                              definition,
                              defIndex
                            ) {
                              return (
                                <li key={defIndex}>
                                  {definition.definition}
                                  {definition.example && (
                                    <div
                                      className={`mt-1 text-sm italic ${mode(
                                        "text-[#757575]",
                                        "text-[#9a9a9a]"
                                      )}`}
                                    >
                                      “{definition.example}”
                                    </div>
                                  )}
                                </li>
                              );
                            })}
                        </ul>

                        {meaning.sinonims && meaning.sinonims.length > 0 && (
                          <div className="mt-4">
                            <span
                              style={{ color: "#a445ed" }}
                              className="text-sm font-medium"
                            >
                              Synonyms
                            </span>
                            <div className="ml-2 inline-flex gap-2 flex-wrap mt-2">
                              {meaning.sinonims.map(function (
                                sinonim,
                                sinonimIndex
                              ) {
                                return (
                                  <button
                                    key={sinonimIndex}
                                    onClick={function () {
                                      handleSinonimClick(sinonim);
                                    }}
                                    className="text-[#a445ed] underline text-sm"
                                  >
                                    {sinonim}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </section>
                    );
                  })}

                <div
                  className={`flex gap-2 text-sm ${mode(
                    "text-[#757575]",
                    "text-[#9a9a9a]"
                  )}`}
                >
                  <div className="flex gap-4 items-center">
                    <p>Source</p>
                    <a
                      className={`hover:underline ${mode(
                        "hover:text-[#a445ed]",
                        "hover:text-[#a445ed]"
                      )}`}
                      href={
                        wordData.sourceUrls && wordData.sourceUrls.length > 0
                          ? wordData.sourceUrls[0]
                          : "https://api.dictionaryapi.dev/"
                      }
                      target="_blank"
                      rel="noreferrer"
                    >
                      {wordData.sourceUrls && wordData.sourceUrls.length > 0
                        ? wordData.sourceUrls[0]
                        : "https://api.dictionaryapi.dev/"}
                    </a>
                  </div>
                  <img src="./link.svg" alt="" />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
