import { useTodos } from "../useTodo";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import clsx from "clsx";



export default function Home() {
  const [countdown, setCountdown] = useState<string>("");
  const [dueAnnouncement, setDueAnnouncement] = useState<string>("");

  const { stats, cats } = useTodos();
  const { nearestToday } = stats;

  useEffect(() => {
    if (!nearestToday?.schedule) {
      setCountdown("");
      setDueAnnouncement("");
      return;
    }

    const targetTime = new Date(nearestToday.schedule).getTime();

    const updateTimer = () => {
      const diff = targetTime - Date.now();

      if (diff <= 0) {
        setCountdown("00:00:00");
        const msg = `Scheduled task due now: ${nearestToday.name}`;
        setDueAnnouncement(msg);

        return false;
      }

      const totalSeconds = Math.floor(diff / 1000);

      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      const formatted = [hours, minutes, seconds]
        .map((unit) => String(unit).padStart(2, "0"))
        .join(":");

      setCountdown(formatted);
      return true;
    };

    if (!updateTimer()) return;

    const interval = setInterval(() => {
      const keepRunning = updateTimer();
      if (!keepRunning) clearInterval(interval);
    }, 1000);

    return () => clearInterval(interval);
  }, [nearestToday?.id, nearestToday?.schedule, nearestToday?.name]);


  return (
    <section className="p-8 pt-24 pb-32 md:pl-32 flex flex-col gap-8">
      <h1 className="sr-only">Dashboard Overview</h1>

      {/* Polite live region for milestone announcements only (not every second) */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {dueAnnouncement}
      </div>

      {/* My To-Dos Card */}
      <section
        aria-labelledby="todos-heading"
        className="border-2 overflow-hidden border-gray-300 dark:border-slate-700 
        dark:md:shadow-[0px_8px_12px_rgba(255,255,255,0.2)] 
        dark:lg:shadow-[0px_8px_12px_rgba(255,255,255,0.2)]
        shadow-xl flex flex-col md:flex-row rounded-md"
      >
        <div className="bg-white dark:bg-slate-600 p-4 w-full items-center justify-center flex flex-col">
          <h2 id="todos-heading" className="text-lg font-medium text-gray-800 dark:text-white">
            My To-Do(s)
          </h2>
          <p className="font-bold text-[3rem] dark:text-white text-gray-900">{stats.total}</p>
        </div>

        <div className=" md:border-l-2 border-gray-300 dark:border-slate-600 p-4 flex bg-[#f5ecee] dark:bg-slate-900 flex-col gap-3 w-full">
          <dl className="flex flex-col gap-3 w-full">
            <div className="flex flex-row w-full items-center justify-between">
              <dt className="text-sm text-gray-800 dark:text-white">Completed</dt>
              <dd className="font-bold p-1 px-2 text-gray-900 dark:text-white cursor-pointer">
                {stats.completed}
              </dd>
            </div>

            <div className="flex flex-row w-full items-center justify-between">
              <dt className="text-sm dark:text-white text-gray-800">Active</dt>
              <dd className="font-bold p-1 px-2 dark:text-white text-gray-900 cursor-pointer">
                {stats.active}
              </dd>
            </div>
          </dl>

          <h3 className="mt-4 text-sm font-bold dark:text-gray-400 text-gray-700 w-full border-b border-gray-300 dark:border-gray-400 pb-1">
            Scheduled
          </h3>

          <dl className="flex flex-col gap-3 w-full">
            <div className="flex flex-col w-full gap-2">
              <div className="flex flex-row w-full items-center justify-between">
                <dt className="text-sm text-gray-800 dark:text-white">Today</dt>
                <dd
                  className={clsx(
                    "font-bold rounded-md p-1 px-2",
                    stats.todayCount
                      ? "text-orange-900 bg-orange-300 cursor-pointer"
                      : "text-gray-800 dark:text-white"
                  )}
                >
                  {stats.todayCount}
                </dd>
              </div>

              {nearestToday && (
                <div
                  aria-label={`Next task ${nearestToday.name} due in ${countdown}`}
                  className="text-sm border border-gray-400 dark:border-slate-700 bg-white/70 dark:bg-slate-600 rounded-md p-2 w-fit flex flex-wrap items-center gap-1.5"
                >
                  <span className="dark:text-white text-gray-800">Next:</span>
                  <span className="p-1 px-2 truncate w-24 font-mono rounded-md border border-gray-400 dark:border-white dark:text-white text-gray-900">
                    {nearestToday.name}
                  </span>
                  <span className="text-gray-800 dark:text-white">in</span>
                  <span className="text-white bg-red-700 p-1 px-2 rounded-md font-mono font-bold">
                    {countdown}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-row w-full items-center justify-between">
              <dt className="text-sm text-gray-800 dark:text-white">Upcoming</dt>
              <dd
                className={clsx(
                  "font-bold rounded-md p-1 px-2",
                  stats.upcomingCount
                    ? "text-green-900 bg-green-300 cursor-pointer"
                    : "text-gray-800 dark:text-white"
                )}
              >
                {stats.upcomingCount}
              </dd>
            </div>

            <div className="flex flex-row w-full items-center justify-between">
              <dt className="text-sm text-gray-800 dark:text-white">Outdated</dt>
              <dd
                className={clsx(
                  "rounded-md p-1 px-2 font-bold",
                  stats.outdatedCount
                    ? "text-gray-900 bg-gray-300 cursor-pointer"
                    : "text-gray-800 dark:text-white"
                )}
              >
                {stats.outdatedCount}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Categories Card */}
      <section
        aria-labelledby="categories-heading"
        className="
        dark:md:shadow-[0px_8px_12px_rgba(255,255,255,0.2)] 
        dark:lg:shadow-[0px_8px_12px_rgba(255,255,255,0.2)]
        dark:border-slate-700
        shadow-xl overflow-hidden flex flex-col md:flex-row border-2 border-gray-300 rounded-md"
      >
        <div className=" bg-white dark:bg-slate-600 w-full items-center justify-center flex flex-col p-4">
          <h2
            id="categories-heading"
            className="text-lg font-medium text-gray-800 dark:text-white"
          >
            Categories
          </h2>
          <p className="font-bold text-[3rem] text-gray-900 dark:text-white">{stats.totalCat}</p>
        </div>

        <div className=" md:border-l-2 dark:border-slate-600 border-gray-300 bg-[#f5ecee] dark:bg-slate-900 p-4 flex flex-col gap-3 w-full">
          {stats.totalCat === 0 ? (
            <div className="flex flex-col gap-4">
              <p className="text-sm text-gray-700 dark:text-gray-400">No categories created yet.</p>
              <Link
                to="./categories"
                className="text-blue-700 hover:text-blue-900 text-sm font-medium underline w-fit rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                Manage categories
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <ul aria-label="Top categories" className="w-full">
                {cats.slice(0, 3).map((cat) => (
                  <li
                    className="flex justify-between items-center py-1.5"
                    key={cat.id}
                  >
                    <span className="border py-1 px-4 rounded-xl border-gray-600 bg-white/70 dark:bg-slate-600 dark:text-white text-gray-900 shadow-sm text-sm">
                      {cat.category}
                    </span>
                  </li>
                ))}
              </ul>
              {cats.length - 3 > 0 && (
                <p className="text-sm text-gray-700 dark:text-gray-400 font-medium">
                  +{cats.length - 3} more categories
                </p>
              )}
            </div>
          )}
        </div>
      </section>

 

    </section>
  );
}
