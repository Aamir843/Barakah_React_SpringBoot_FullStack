
// import { useEffect, useMemo, useState } from 'react';
// import {
//   BookOpen, CalendarCheck, ChevronLeft, ChevronRight, Dumbbell,
//   Flame, LogOut, MoonStar, Plus, Trophy, Trash2
// } from 'lucide-react';

// const API = import.meta.env.VITE_API_URL || 'https://streako.duckdns.org';
// const APP_START_DATE = '2026-12-01';
// const MAX_BACKDATE_DAYS = 6;

// type User = {
//   id: number;
//   name: string;
//   email: string;
//   token: string;
// };

// type Habit = {
//   id: number;
//   name: string;
//   description: string;
//   type: 'BUILD' | 'QUIT';
//   currentStreak: number;
//   longestStreak: number;
//   completionPercent: number;
//   successfulDays: number;
//   daysTracked: number;
//   checkins: {
//     date: string;
//     successful: boolean;
//     note: string;
//   }[];
// };

// type Entry = {
//   id: number;
//   entryDate: string;
//   prayer: number;
//   quran: boolean;
//   exercise: boolean;
//   reading: boolean;
//   chores: boolean;
//   sleptAfterFajr: boolean;
//   notes: string;
//   points: number;
// };

// const dateString = (date: Date) => {
//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, '0');
//   const day = String(date.getDate()).padStart(2, '0');
//   return `${year}-${month}-${day}`;
// };

// const parseDate = (value: string) => {
//   const [year, month, day] = value.split('-').map(Number);
//   return new Date(year, month - 1, day);
// };

// const addDays = (value: string, amount: number) => {
//   const date = parseDate(value);
//   date.setDate(date.getDate() + amount);
//   return dateString(date);
// };

// const monthString = (value: string) => value.slice(0, 7);

// function request(path: string, token: string, options: RequestInit = {}) {
//   return fetch(API + path, {
//     ...options,
//     headers: {
//       'Content-Type': 'application/json',
//       Authorization: 'Bearer ' + token,
//       ...options.headers
//     }
//   }).then(async response => {
//     const data = response.status === 204 ? null : await response.json();

//     if (!response.ok) {
//       throw new Error(data?.error || data?.message || 'Request failed');
//     }

//     return data;
//   });
// }

// export default function App() {
//   const [user, setUser] = useState<User | null>(() => {
//     const stored = localStorage.getItem('barakah-user');
//     return stored ? JSON.parse(stored) : null;
//   });

//   const [mode, setMode] = useState('login');
//   const [form, setForm] = useState({
//     email: '',
//     password: '',
//     name: ''
//   });

//   const [tab, setTab] = useState('group');

//   const [prayer, setPrayer] = useState(0);
//   const [checks, setChecks] = useState({
//     quran: false,
//     exercise: false,
//     reading: false,
//     chores: false,
//     sleptAfterFajr: false
//   });
//   const [notes, setNotes] = useState('');

//   const [entries, setEntries] = useState<Entry[]>([]);
//   const [board, setBoard] = useState<any[]>([]);
//   const [period, setPeriod] = useState('month');
//   const [habits, setHabits] = useState<Habit[]>([]);

//   const [newHabit, setNewHabit] = useState({
//     name: '',
//     description: '',
//     type: 'QUIT'
//   });

//   const [msg, setMsg] = useState('');

//   // India-local calendar date.
//   const today = dateString(new Date());

//   // Before launch, January 1 is displayed as the initial date.
//   const initialDate = today < APP_START_DATE ? APP_START_DATE : today;

//   const [selectedDate, setSelectedDate] = useState(initialDate);
//   const [calendarMonth, setCalendarMonth] = useState(monthString(initialDate));

//   const trackingStarted = today >= APP_START_DATE;
//   const earliestAllowed = today < APP_START_DATE
//     ? APP_START_DATE
//     : [APP_START_DATE, addDays(today, -MAX_BACKDATE_DAYS)].sort().reverse()[0];

//   const selectedDateAllowed =
//     selectedDate >= APP_START_DATE &&
//     selectedDate <= today &&
//     selectedDate >= earliestAllowed;

//   const selectedEntry = entries.find(
//     entry => entry.entryDate === selectedDate
//   );

//   const total =
//     prayer +
//     5 * Number(checks.quran) +
//     5 * Number(checks.exercise) +
//     5 * Number(checks.reading);

//   const calendarDate = parseDate(calendarMonth + '-01');
//   const calendarYear = calendarDate.getFullYear();
//   const calendarMonthIndex = calendarDate.getMonth();
//   const firstWeekday = calendarDate.getDay();
//   const daysInMonth = new Date(
//     calendarYear,
//     calendarMonthIndex + 1,
//     0
//   ).getDate();

//   const calendarCells = useMemo(
//     () => [
//       ...Array(firstWeekday).fill(null),
//       ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
//     ],
//     [firstWeekday, daysInMonth]
//   );

//   const previousMonth = () => {
//     const date = parseDate(calendarMonth + '-01');
//     date.setMonth(date.getMonth() - 1);
//     const next = monthString(dateString(date));

//     if (next >= '2027-01') {
//       setCalendarMonth(next);
//     }
//   };

//   const nextMonth = () => {
//     const date = parseDate(calendarMonth + '-01');
//     date.setMonth(date.getMonth() + 1);
//     const next = monthString(dateString(date));

//     if (next <= monthString(today)) {
//       setCalendarMonth(next);
//     }
//   };

//   const canGoPrevious = calendarMonth > '2027-01';
//   const canGoNext = calendarMonth < monthString(today);

//   const isDateSelectable = (date: string) =>
//     date >= APP_START_DATE &&
//     date <= today &&
//     date >= earliestAllowed;

//   useEffect(() => {
//     const params = new URLSearchParams(window.location.search);
//     const token = params.get('token');

//     if (token) {
//       fetch(API + '/api/me', {
//         headers: { Authorization: 'Bearer ' + token }
//       })
//         .then(response => {
//           if (!response.ok) throw Error('Google sign-in failed');
//           return response.json();
//         })
//         .then(me => {
//           const loggedInUser = { ...me, token };
//           setUser(loggedInUser);
//           localStorage.setItem(
//             'barakah-user',
//             JSON.stringify(loggedInUser)
//           );
//           window.history.replaceState({}, '', '/');
//         })
//         .catch(() =>
//           setMsg('Google sign-in could not be completed. Please try again.')
//         );
//     }
//   }, []);

//   async function auth() {
//     try {
//       const response = await fetch(
//         API + '/api/auth/' + (mode === 'login' ? 'login' : 'register'),
//         {
//           method: 'POST',
//           headers: { 'Content-Type': 'application/json' },
//           body: JSON.stringify(form)
//         }
//       );

//       const data = await response.json();

//       if (!response.ok) {
//         throw Error(data.error || 'Authentication failed');
//       }

//       const loggedInUser = { ...data };
//       setUser(loggedInUser);
//       localStorage.setItem(
//         'barakah-user',
//         JSON.stringify(loggedInUser)
//       );
//       setMsg('');
//     } catch (error: any) {
//       setMsg(error.message);
//     }
//   }

//   function logout() {
//     localStorage.removeItem('barakah-user');
//     setUser(null);
//   }

//   async function load() {
//     if (!user) return;

//     try {
//       const [groupEntries, personalHabits] = await Promise.all([
//         request('/api/group/entries', user.token),
//         request('/api/personal/habits', user.token)
//       ]);

//       setEntries(groupEntries);
//       setHabits(personalHabits);

//       const leaderboard = await request(
//         '/api/group/leaderboard?period=' + period,
//         user.token
//       );

//       setBoard(leaderboard);
//     } catch (error: any) {
//       setMsg(error.message);
//     }
//   }

//   useEffect(() => {
//     load();
//   }, [user, period]);

//   // Whenever the selected date or entries change, load that day's form.
//   useEffect(() => {
//     const entry = entries.find(
//       item => item.entryDate === selectedDate
//     );

//     setPrayer(entry?.prayer ?? 0);
//     setChecks({
//       quran: entry?.quran ?? false,
//       exercise: entry?.exercise ?? false,
//       reading: entry?.reading ?? false,
//       chores: entry?.chores ?? false,
//       sleptAfterFajr: entry?.sleptAfterFajr ?? false
//     });
//     setNotes(entry?.notes ?? '');
//   }, [selectedDate, entries]);

//   function selectDate(date: string) {
//     if (!isDateSelectable(date)) return;
//     setSelectedDate(date);
//     setMsg('');
//   }

//   async function saveEntry() {
//     if (!user || !selectedDateAllowed) return;

//     try {
//       await request('/api/group/entries', user.token, {
//         method: 'PUT',
//         body: JSON.stringify({
//           entryDate: selectedDate,
//           prayer,
//           ...checks,
//           dayStarted: null,
//           dayEnded: null,
//           notes
//         })
//       });

//       setMsg(
//         selectedDate === today
//           ? 'Daily group check-in saved.'
//           : 'Backdated group entry saved. No leaderboard points awarded.'
//       );

//       await load();
//     } catch (error: any) {
//       setMsg(error.message);
//     }
//   }

//   async function createHabit() {
//     if (!user || !newHabit.name.trim()) return;

//     if (!selectedDateAllowed) {
//       setMsg('Select an available tracking date first.');
//       return;
//     }

//     try {
//       await request('/api/personal/habits', user.token, {
//         method: 'POST',
//         body: JSON.stringify({
//           ...newHabit,
//           startDate: selectedDate
//         })
//       });

//       setNewHabit({
//         name: '',
//         description: '',
//         type: 'QUIT'
//       });

//       setMsg('Personal habit created.');
//       await load();
//     } catch (error: any) {
//       setMsg(error.message);
//     }
//   }

//   async function mark(habit: Habit, success: boolean) {
//     if (!user || !selectedDateAllowed) return;

//     try {
//       await request(
//         '/api/personal/habits/' + habit.id + '/checkins',
//         user.token,
//         {
//           method: 'PUT',
//           body: JSON.stringify({
//             date: selectedDate,
//             successful: success,
//             note: ''
//           })
//         }
//       );

//       setMsg(
//         selectedDate === today
//           ? 'Habit check-in saved.'
//           : 'Backdated habit check-in saved. Your streak has been updated.'
//       );

//       await load();
//     } catch (error: any) {
//       setMsg(error.message);
//     }
//   }

//   async function removeHabit(id: number) {
//     if (!user) return;

//     if (!confirm('Delete this personal habit and its history?')) return;

//     try {
//       await request('/api/personal/habits/' + id, user.token, {
//         method: 'DELETE'
//       });
//       await load();
//     } catch (error: any) {
//       setMsg(error.message);
//     }
//   }

//   const selectedDateLabel = parseDate(selectedDate).toLocaleDateString(
//     'en-IN',
//     {
//       day: 'numeric',
//       month: 'long',
//       year: 'numeric'
//     }
//   );

//   if (!user) {
//     return (
//       <main className="auth">
//         <section className="authbox">
//           <div className="crescent">☾</div>
//           <small>INTENTION · CONSISTENCY · GROWTH</small>
//           <h1>Barakah</h1>
//           <p>Small steps. Steady growth.</p>

//           <div className="switch">
//             <button
//               onClick={() => setMode('login')}
//               className={mode === 'login' ? 'on' : ''}
//             >
//               Login
//             </button>
//             <button
//               onClick={() => setMode('register')}
//               className={mode === 'register' ? 'on' : ''}
//             >
//               Register
//             </button>
//           </div>

//           {mode === 'register' && (
//             <input
//               placeholder="Your name"
//               value={form.name}
//               onChange={e =>
//                 setForm({ ...form, name: e.target.value })
//               }
//             />
//           )}

//           <input
//             placeholder="Email"
//             type="email"
//             value={form.email}
//             onChange={e =>
//               setForm({ ...form, email: e.target.value })
//             }
//           />

//           <input
//             placeholder="Password (min 8 characters)"
//             type="password"
//             value={form.password}
//             onChange={e =>
//               setForm({ ...form, password: e.target.value })
//             }
//           />

//           <button className="primary" onClick={auth}>
//             {mode === 'login' ? 'Login' : 'Create account'}
//           </button>

//           <a
//             href={API + '/oauth2/authorization/google'}
//             className="google"
//           >
//             Continue with Google
//           </a>

//           {msg && <p className="error">{msg}</p>}

//           <small className="hint">
//             Google login requires OAuth credentials in the backend configuration.
//           </small>
//         </section>
//       </main>
//     );
//   }

//   return (
//     <>
//       <header>
//         <b>☾ Barakah</b>
//         <span>
//           {user.name}
//           <button onClick={logout}>
//             <LogOut size={16} />
//           </button>
//         </span>
//       </header>

//       <main className="wrap">
//         <section className="hero">
//           <small>ASSALAMU ALAIKUM</small>
//           <h1>Small steps. Steady growth.</h1>
//           <p>Build consistency, one day at a time.</p>
//           <p className="launch-note">
//             <CalendarCheck size={14} />
//             Official journey begins 1 January 2027
//           </p>
//         </section>

//         <nav>
//           <button
//             className={tab === 'group' ? 'active' : ''}
//             onClick={() => setTab('group')}
//           >
//             <CalendarCheck />Group
//           </button>
//           <button
//             className={tab === 'personal' ? 'active' : ''}
//             onClick={() => setTab('personal')}
//           >
//             <Flame />Personal habits
//           </button>
//           <button
//             className={tab === 'leaderboard' ? 'active' : ''}
//             onClick={() => setTab('leaderboard')}
//           >
//             <Trophy />Leaderboard
//           </button>
//         </nav>

//         {tab !== 'leaderboard' && (
//           <section className="panel calendar-panel">
//             <div className="calendar-heading">
//               <div>
//                 <h2><CalendarCheck size={19} /> Tracking calendar</h2>
//                 <p className="muted">
//                   Select a date to view or update your check-ins.
//                 </p>
//               </div>
//               <div className="calendar-navigation">
//                 <button
//                   onClick={previousMonth}
//                   disabled={!canGoPrevious}
//                   aria-label="Previous month"
//                 >
//                   <ChevronLeft size={18} />
//                 </button>
//                 <strong>
//                   {calendarDate.toLocaleDateString('en-IN', {
//                     month: 'long',
//                     year: 'numeric'
//                   })}
//                 </strong>
//                 <button
//                   onClick={nextMonth}
//                   disabled={!canGoNext}
//                   aria-label="Next month"
//                 >
//                   <ChevronRight size={18} />
//                 </button>
//               </div>
//             </div>

//             <div className="calendar-grid">
//               {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
//                 <div className="calendar-weekday" key={day}>
//                   {day}
//                 </div>
//               ))}

//               {calendarCells.map((day, index) => {
//                 if (!day) {
//                   return <div className="calendar-empty" key={'empty-' + index} />;
//                 }

//                 const date = dateString(
//                   new Date(calendarYear, calendarMonthIndex, day)
//                 );

//                 const selectable = isDateSelectable(date);
//                 const selected = selectedDate === date;
//                 const hasEntry = entries.some(
//                   entry => entry.entryDate === date
//                 );

//                 return (
//                   <button
//                     key={date}
//                     className={[
//                       'calendar-day',
//                       selected ? 'selected' : '',
//                       !selectable ? 'disabled' : '',
//                       hasEntry ? 'has-entry' : ''
//                     ].join(' ')}
//                     disabled={!selectable}
//                     onClick={() => selectDate(date)}
//                     title={hasEntry ? 'Entry saved' : 'No entry saved'}
//                   >
//                     {day}
//                     {hasEntry && <span className="calendar-dot" />}
//                   </button>
//                 );
//               })}
//             </div>

//             <div className="calendar-legend">
//               <span><i className="legend-selected" /> Selected date</span>
//               <span><i className="legend-entry" /> Entry saved</span>
//               <span><i className="legend-disabled" /> Unavailable</span>
//             </div>

//             <div className="selected-date-info">
//               <div>
//                 <small>SELECTED DATE</small>
//                 <strong>{selectedDateLabel}</strong>
//               </div>
//               {!trackingStarted ? (
//                 <span className="date-status">Starts tomorrow</span>
//               ) : selectedDateAllowed ? (
//                 <span className="date-status available">Available</span>
//               ) : (
//                 <span className="date-status">Outside logging window</span>
//               )}
//             </div>

//             {!trackingStarted && (
//               <p className="muted">
//                 Your first check-in becomes available on 1 January 2027.
//               </p>
//             )}
//           </section>
//         )}

//         {tab === 'group' && (
//           <>
//             <section className="score">
//               <small>
//                 {selectedDate === today
//                   ? "TODAY'S GROUP SCORE"
//                   : 'GROUP SCORE'}
//               </small>
//               <strong>{total}<i>/20</i></strong>
//               <p>
//                 {selectedDate === today ? 'Daily check-in' : 'Historical check-in'}
//                 {' · '}{selectedDate}
//               </p>
//             </section>

//             <section className="panel">
//               <h2>Daily group check-in</h2>

//               {!selectedDateAllowed && (
//                 <p className="date-warning">
//                   This date is not available for logging.
//                 </p>
//               )}

//               <div className="habit">
//                 <MoonStar />
//                 <span>
//                   <b>Prayers</b>
//                   <small>One point for each prayer</small>
//                 </span>
//                 <select
//                   value={prayer}
//                   disabled={!selectedDateAllowed}
//                   onChange={e => setPrayer(+e.target.value)}
//                 >
//                   {[0, 1, 2, 3, 4, 5].map(number => (
//                     <option value={number} key={number}>
//                       {number}/5
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {(['quran', 'exercise', 'reading'] as const).map((key, index) => (
//                 <label className="habit" key={key}>
//                   <span className="habiticon">
//                     {index === 0 ? (
//                       <BookOpen />
//                     ) : index === 1 ? (
//                       <Dumbbell />
//                     ) : (
//                       <BookOpen />
//                     )}
//                   </span>
//                   <span>
//                     <b>{key[0].toUpperCase() + key.slice(1)}</b>
//                     <small>
//                       {key === 'reading'
//                         ? 'At least five pages'
//                         : 'Completed on this date'}
//                     </small>
//                   </span>
//                   <em>+5</em>
//                   <input
//                     type="checkbox"
//                     checked={checks[key]}
//                     disabled={!selectedDateAllowed}
//                     onChange={e =>
//                       setChecks({
//                         ...checks,
//                         [key]: e.target.checked
//                       })
//                     }
//                   />
//                 </label>
//               ))}

//               <details>
//                 <summary>Additional reflection</summary>

//                 <label>
//                   <input
//                     type="checkbox"
//                     checked={checks.chores}
//                     disabled={!selectedDateAllowed}
//                     onChange={e =>
//                       setChecks({ ...checks, chores: e.target.checked })
//                     }
//                   />
//                   Helped with chores
//                 </label>

//                 <label>
//                   <input
//                     type="checkbox"
//                     checked={checks.sleptAfterFajr}
//                     disabled={!selectedDateAllowed}
//                     onChange={e =>
//                       setChecks({
//                         ...checks,
//                         sleptAfterFajr: e.target.checked
//                       })
//                     }
//                   />
//                   Slept after Fajr
//                 </label>

//                 <textarea
//                   placeholder="Notes / highlights"
//                   value={notes}
//                   disabled={!selectedDateAllowed}
//                   onChange={e => setNotes(e.target.value)}
//                 />
//               </details>

//               <button
//                 className="primary"
//                 disabled={!selectedDateAllowed}
//                 onClick={saveEntry}
//               >
//                 Save {selectedDate === today ? "today's" : "selected day's"} entry
//               </button>

//               {selectedDate !== today && selectedDateAllowed && (
//                 <p className="muted backdate-note">
//                   Backdated entries count toward tracking, not leaderboard points.
//                 </p>
//               )}
//             </section>

//             <section className="panel">
//               <h2>My recent entries</h2>
//               {entries.length === 0 && (
//                 <p className="muted">Your entries will appear here from 1 January 2027.</p>
//               )}
//               {entries.slice(0, 7).map(entry => (
//                 <button
//                   className="line entry-line"
//                   key={entry.id}
//                   onClick={() => {
//                     setSelectedDate(entry.entryDate);
//                     setCalendarMonth(monthString(entry.entryDate));
//                   }}
//                 >
//                   <span>{entry.entryDate}</span>
//                   <b>{entry.points}/20</b>
//                 </button>
//               ))}
//             </section>
//           </>
//         )}

//         {tab === 'personal' && (
//           <>
//             <section className="panel">
//               <h2>Create a personal habit</h2>
//               <p className="muted">
//                 Only you can see your personal habits and check-ins.
//               </p>

//               <input
//                 placeholder="e.g. Avoid sugar, read 10 pages..."
//                 value={newHabit.name}
//                 onChange={e =>
//                   setNewHabit({ ...newHabit, name: e.target.value })
//                 }
//               />

//               <input
//                 placeholder="Optional description"
//                 value={newHabit.description}
//                 onChange={e =>
//                   setNewHabit({ ...newHabit, description: e.target.value })
//                 }
//               />

//               <select
//                 value={newHabit.type}
//                 onChange={e =>
//                   setNewHabit({ ...newHabit, type: e.target.value })
//                 }
//               >
//                 <option value="QUIT">Quit a habit (avoid sugar)</option>
//                 <option value="BUILD">Build a habit (Quran, walking)</option>
//               </select>

//               <button
//                 className="primary"
//                 disabled={!selectedDateAllowed}
//                 onClick={createHabit}
//               >
//                 <Plus size={16} /> Create habit
//               </button>

//               <p className="muted">
//                 New habits start on the selected date: {selectedDateLabel}.
//               </p>
//             </section>

//             {habits.map(habit => {
//               const checkin = habit.checkins?.find(
//                 item => item.date === selectedDate
//               );

//               return (
//                 <section className="panel habitcard" key={habit.id}>
//                   <div className="cardhead">
//                     <div>
//                       <h2>{habit.name}</h2>
//                       <small>
//                         {habit.type === 'QUIT' ? 'Avoid / quit' : 'Build / practice'}
//                         {' · '}{habit.description}
//                       </small>
//                     </div>
//                     <button
//                       className="delete"
//                       onClick={() => removeHabit(habit.id)}
//                     >
//                       <Trash2 size={16} />
//                     </button>
//                   </div>

//                   <div className="streak">
//                     <div>
//                       <Flame />
//                       <strong>{habit.currentStreak}</strong>
//                       <small>Current streak</small>
//                     </div>
//                     <div>
//                       <Trophy />
//                       <strong>{habit.longestStreak}</strong>
//                       <small>Longest streak</small>
//                     </div>
//                     <div>
//                       <b>{habit.completionPercent}%</b>
//                       <small>Completion</small>
//                     </div>
//                   </div>

//                   <div className="bar">
//                     <span style={{ width: habit.completionPercent + '%' }} />
//                   </div>

//                   <p className="muted">
//                     {habit.successfulDays} successful days out of {habit.daysTracked} tracked days
//                   </p>

//                   <p className="selected-habit-date">
//                     {selectedDateLabel}: {
//                       checkin
//                         ? checkin.successful ? 'Successful' : 'Missed'
//                         : 'Not logged'
//                     }
//                   </p>

//                   <div className="actions">
//                     <button
//                       className="yes"
//                       disabled={!selectedDateAllowed}
//                       onClick={() => mark(habit, true)}
//                     >
//                       ✓ Successful
//                     </button>
//                     <button
//                       className="no"
//                       disabled={!selectedDateAllowed}
//                       onClick={() => mark(habit, false)}
//                     >
//                       Mark missed
//                     </button>
//                   </div>

//                   <small className="muted">
//                     Check-ins for previous dates can update your streak.
//                   </small>
//                 </section>
//               );
//             })}
//           </>
//         )}

//         {tab === 'leaderboard' && (
//           <section className="panel">
//             <h2><Trophy /> Group leaderboard</h2>
//             <p className="muted">
//               Personal habits are never included in this ranking.
//             </p>

//             <div className="switch">
//               <button
//                 className={period === 'month' ? 'on' : ''}
//                 onClick={() => setPeriod('month')}
//               >
//                 This month
//               </button>
//               <button
//                 className={period === 'year' ? 'on' : ''}
//                 onClick={() => setPeriod('year')}
//               >
//                 This year
//               </button>
//             </div>

//             <div className="reward">
//               🏆 ₹500 Amazon Gift Card — first place
//             </div>

//             {board.map((person, index) => (
//               <div className="line" key={person.userId}>
//                 <span>
//                   #{index + 1}　{person.userId === user.id ? 'You' : person.name}
//                   <small>{person.days} days logged</small>
//                 </span>
//                 <b>{person.points} pts</b>
//               </div>
//             ))}

//             {board.length === 0 && (
//               <p className="muted">
//                 The leaderboard will begin collecting eligible entries from 1 January 2027.
//               </p>
//             )}
//           </section>
//         )}

//         {msg && <p className="toast">{msg}</p>}

//         <footer>اللهم أعنّا على ذكرك وشكرك وحسن عبادتك</footer>
//       </main>
//     </>
//   );
// }




// import { useEffect, useMemo, useState, type FormEvent } from 'react';
// import {
//   BookOpen, CalendarCheck, Check, ChevronLeft, ChevronRight, Dumbbell,
//   Flame, LogOut, MoonStar, Plus, Trophy, Trash2, Sparkles, Leaf
// } from 'lucide-react';
// import './style.css';

// const API = import.meta.env.VITE_API_URL ||
//   (import.meta.env.DEV
//     ? 'http://localhost:8080'
//     : 'https://streako.duckdns.org');

// const APP_START_DATE = '2026-12-01';
// const MAX_BACKDATE_DAYS = 6;
// const [fajrReaction, setFajrReaction] = useState(false);
// const [fajrReactionId, setFajrReactionId] = useState(0);

// type User = { id: number; name: string; email: string; token: string };
// type Checkin = { date: string; successful: boolean; note: string };
// type Habit = {
//   id: number; name: string; description: string; type: 'BUILD' | 'QUIT';
//   currentStreak: number; longestStreak: number; completionPercent: number;
//   successfulDays: number; daysTracked: number; checkins: Checkin[];
// };
// type Entry = {
//   id: number; entryDate: string; prayer: number; quran: boolean; exercise: boolean;
//   fajr: boolean;
//   reading: boolean; chores: boolean; sleptAfterFajr: boolean; notes: string; points: number;
// };
// type Leader = { userId: number; name: string; days: number; points: number };
// type Checks = Pick<
//   Entry,
//   'fajr' | 'quran' | 'exercise' | 'reading' |
//   'chores' | 'sleptAfterFajr'
// >;

// const emptyChecks: Checks = {
//   fajr: false,
//   quran: false,
//   exercise: false,
//   reading: false,
//   chores: false,
//   sleptAfterFajr: false
// };
// const dateString = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
// const parseDate = (value: string) => { const [y, m, d] = value.split('-').map(Number); return new Date(y, m - 1, d); };
// const addDays = (value: string, days: number) => { const date = parseDate(value); date.setDate(date.getDate() + days); return dateString(date); };
// const monthString = (value: string) => value.slice(0, 7);
// const formatDate = (value: string) => parseDate(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
// const getToday = () => {
//   const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
//   const value = (type: string) => parts.find(part => part.type === type)?.value ?? '';
//   return `${value('year')}-${value('month')}-${value('day')}`;
// };

// async function request(path: string, token: string, options: RequestInit = {}) {
// console.log("Environment:", import.meta.env.MODE);
// console.log("API Base URL:", API);
//   const response = await fetch(API + path, {
//     ...options,
//     headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...options.headers }
//   });
//   const text = await response.text();
//   let data: any = null;
//   if (text) { try { data = JSON.parse(text); } catch { throw new Error('Unexpected server response'); } }
//   if (!response.ok) throw new Error(data?.error || data?.message || 'Request failed');
//   return data;
// }

// export default function App() {
//   const [user, setUser] = useState<User | null>(() => {
//     try { const saved = localStorage.getItem('barakah-user'); return saved ? JSON.parse(saved) : null; }
//     catch { return null; }
//   });
//   const [mode, setMode] = useState<'login' | 'register'>('login');
//   const [form, setForm] = useState({ email: '', password: '', name: '' });
//   const [tab, setTab] = useState<'group' | 'personal' | 'leaderboard'>('group');
//   const [prayer, setPrayer] = useState(0);
//   const [checks, setChecks] = useState<Checks>(emptyChecks);
//   const [notes, setNotes] = useState('');
//   const [entries, setEntries] = useState<Entry[]>([]);
//   const [board, setBoard] = useState<Leader[]>([]);
//   const [period, setPeriod] = useState<'month' | 'year'>('month');
//   const [habits, setHabits] = useState<Habit[]>([]);
//   const [newHabit, setNewHabit] = useState<{ name: string; description: string; type: 'BUILD' | 'QUIT' }>({ name: '', description: '', type: 'QUIT' });
//   const [msg, setMsg] = useState('');
//   const [busy, setBusy] = useState(false);
//   const [today, setToday] = useState(getToday);
//   const [selectedDate, setSelectedDate] = useState(() => getToday() < APP_START_DATE ? APP_START_DATE : getToday());
//   const [calendarMonth, setCalendarMonth] = useState(() => monthString(getToday() < APP_START_DATE ? APP_START_DATE : getToday()));

//   useEffect(() => {
//     const timer = window.setInterval(() => setToday(getToday()), 60_000);
//     return () => window.clearInterval(timer);
//   }, []);

//   const trackingStarted = today >= APP_START_DATE;
//   const earliestAllowed = today < APP_START_DATE ? APP_START_DATE : [APP_START_DATE, addDays(today, -MAX_BACKDATE_DAYS)].sort().reverse()[0];
//   const isDateSelectable = (date: string) => date >= earliestAllowed && date >= APP_START_DATE && date <= today;
//   const selectedDateAllowed = isDateSelectable(selectedDate);
//   const total =
//   prayer +
//   5 * Number(checks.fajr) +
//   5 * Number(checks.quran) +
//   5 * Number(checks.exercise) +
//   5 * Number(checks.reading);
//   const calendarDate = parseDate(calendarMonth + '-01');
//   const calendarYear = calendarDate.getFullYear();
//   const calendarMonthIndex = calendarDate.getMonth();
//   const daysInMonth = new Date(calendarYear, calendarMonthIndex + 1, 0).getDate();
//   const calendarCells = useMemo(() => [
//     ...Array(calendarDate.getDay()).fill(null),
//     ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
//   ] as (number | null)[], [calendarMonth]);
//   const canGoPrevious = calendarMonth > monthString(APP_START_DATE);
//   const canGoNext = calendarMonth < monthString(today);
//   const entryDates = useMemo(() => new Set(entries.map(e => e.entryDate)), [entries]);
//   const selectedDateLabel = formatDate(selectedDate);

//   const changeMonth = (amount: number) => {
//     const date = parseDate(calendarMonth + '-01');
//     date.setMonth(date.getMonth() + amount);
//     const next = monthString(dateString(date));
//     if (next >= monthString(APP_START_DATE) && next <= monthString(today)) setCalendarMonth(next);
//   };
//   const selectDate = (date: string) => { if (isDateSelectable(date)) { setSelectedDate(date); setMsg(''); } };

//   useEffect(() => {
//     const token = new URLSearchParams(window.location.search).get('token');
//     if (!token) return;
//     fetch(API + '/api/me', { headers: { Authorization: 'Bearer ' + token } })
//       .then(async response => { if (!response.ok) throw new Error('Google sign-in failed'); return response.json(); })
//       .then(me => {
//         const loggedInUser = { ...me, token };
//         setUser(loggedInUser);
//         localStorage.setItem('barakah-user', JSON.stringify(loggedInUser));
//         window.history.replaceState({}, '', window.location.pathname);
//       })
//       .catch(() => setMsg('Google sign-in could not be completed. Please try again.'));
//   }, []);

//   async function auth(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     setBusy(true); setMsg('');
//     try {
//       const response = await fetch(API + '/api/auth/' + mode, {
//         method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form)
//       });
//       const data = await response.json();
//       if (!response.ok) throw new Error(data.error || data.message || 'Authentication failed');
//       setUser(data); localStorage.setItem('barakah-user', JSON.stringify(data)); setMsg('');
//     } catch (error) { setMsg(error instanceof Error ? error.message : 'Authentication failed'); }
//     finally { setBusy(false); }
//   }
//   function logout() { localStorage.removeItem('barakah-user'); setUser(null); setEntries([]); setHabits([]); setBoard([]); setMsg(''); }

//   useEffect(() => {
//     if (!user) return;
//     let cancelled = false;
//     Promise.all([
//       request('/api/group/entries', user.token),
//       request('/api/personal/habits', user.token),
//       request('/api/group/leaderboard?period=' + period, user.token)
//     ]).then(([groupEntries, personalHabits, leaderboard]) => {
//       if (!cancelled) { setEntries(groupEntries); setHabits(personalHabits); setBoard(leaderboard); }
//     }).catch(error => { if (!cancelled) setMsg(error.message); });
//     return () => { cancelled = true; };
//   }, [user, period]);

//   async function reload() {
//     if (!user) return;
//     const [groupEntries, personalHabits, leaderboard] = await Promise.all([
//       request('/api/group/entries', user.token),
//       request('/api/personal/habits', user.token),
//       request('/api/group/leaderboard?period=' + period, user.token)
//     ]);
//     setEntries(groupEntries); setHabits(personalHabits); setBoard(leaderboard);
//   }

//   useEffect(() => {
//     const entry = entries.find(item => item.entryDate === selectedDate);
//     setPrayer(entry?.prayer ?? 0);
//    setChecks({
//   fajr: entry?.fajr ?? false,
//   quran: entry?.quran ?? false,
//   exercise: entry?.exercise ?? false,
//   reading: entry?.reading ?? false,
//   chores: entry?.chores ?? false,
//   sleptAfterFajr: entry?.sleptAfterFajr ?? false
// });setNotes(entry?.notes ?? '');
//   }, [selectedDate, entries]);

//   async function perform(action: () => Promise<void>, success: string) {
//     if (busy || !user) return;
//     setBusy(true); setMsg('');
//     try { await action(); await reload(); setMsg(success); }
//     catch (error) { setMsg(error instanceof Error ? error.message : 'Something went wrong'); }
//     finally { setBusy(false); }
//   }
// //   function saveEntry() {
// //     if (!user || !selectedDateAllowed) return;
// //     perform(() => request('/api/group/entries', user.token, {
// //       method: 'PUT', body: JSON.stringify({ entryDate: selectedDate, prayer, ...checks, dayStarted: null, dayEnded: null, notes })
// //     }), selectedDate === today ? 'Daily group check-in saved.' : 'Backdated entry saved. No leaderboard points awarded.');
// //   }

// function saveEntry() {
//   if (!user || !selectedDateAllowed) return;

//   perform(
//     () => request('/api/group/entries', user.token, {
//       method: 'PUT',
//       body: JSON.stringify({
//         entryDate: selectedDate,
//         prayer,
//         ...checks,
//         dayStarted: null,
//         dayEnded: null,
//         notes
//       })
//     }),
//     'Check-in saved. Leaderboard points updated!'
//   );
// }
//   function createHabit() {
//     if (!user || !selectedDateAllowed || !newHabit.name.trim()) return;
//     perform(async () => {
//       await request('/api/personal/habits', user.token, { method: 'POST', body: JSON.stringify({ ...newHabit, name: newHabit.name.trim(), startDate: selectedDate }) });
//       setNewHabit({ name: '', description: '', type: 'QUIT' });
//     }, 'Personal habit created.');
//   }
//   function mark(habit: Habit, success: boolean) {
//     if (!user || !selectedDateAllowed) return;
//     perform(() => request(`/api/personal/habits/${habit.id}/checkins`, user.token, {
//       method: 'PUT', body: JSON.stringify({ date: selectedDate, successful: success, note: '' })
//     }), selectedDate === today ? 'Habit check-in saved.' : 'Backdated habit check-in saved. Your streak has been updated.');
//   }
//   function removeHabit(id: number) {
//     if (!user || !window.confirm('Delete this personal habit and its history?')) return;
//     perform(() => request(`/api/personal/habits/${id}`, user.token, { method: 'DELETE' }), 'Habit deleted.');
//   }

//   if (!user) return (
//     <main className="auth">
//       <section className="authbox">
//         <div className="brandmark">☾</div>
//         <span className="eyebrow">INTENTION · CONSISTENCY · GROWTH</span>
//         <h1>Barakah</h1><p>Small steps. Steady growth.</p>
//         <div className="switch" role="group" aria-label="Authentication mode">
//           <button type="button" className={mode === 'login' ? 'on' : ''} onClick={() => { setMode('login'); setMsg(''); }}>Sign in</button>
//           <button type="button" className={mode === 'register' ? 'on' : ''} onClick={() => { setMode('register'); setMsg(''); }}>Create account</button>
//         </div>
//         <form onSubmit={auth} className="auth-form">
//           {mode === 'register' && <label>Your name<input required autoComplete="name" placeholder="Your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>}
//           <label>Email address<input required type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
//           <label>Password<input required minLength={8} type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="At least 8 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></label>
//           <button className="primary" disabled={busy} type="submit">{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
//         </form>
//         <div className="divider"><span>or</span></div>
//         <a className="google" href={API + '/oauth2/authorization/google'}>Continue with Google</a>
//         {msg && <p className="feedback" role="status">{msg}</p>}
//         <small className="hint">Google sign-in requires OAuth credentials configured on the backend.</small>
//       </section>
//     </main>
//   );

//   return (
//     <>
//       <header className="topbar"><div className="topbar-inner">
//         <div className="logo"><span className="logo-icon">☾</span> Barakah</div>
//         <div className="account"><span className="avatar">{user.name?.charAt(0)?.toUpperCase() || 'U'}</span><span className="account-name">{user.name}</span><button className="icon-button logout" onClick={logout} aria-label="Log out" title="Log out"><LogOut size={18} /></button></div>
//       </div></header>
//       <main className="wrap">
//         <section className="hero"><div><span className="eyebrow">ASSALAMU ALAIKUM</span><h1>Small steps.<br /><em>Steady growth.</em></h1><p>Build consistency, one meaningful day at a time.</p><div className="launch-pill"><CalendarCheck size={15} /> Journey started 1 January 2027</div></div><div className="hero-art" aria-hidden="true"><span>☾</span><i>✦</i></div></section>
//         <nav className="tabs" aria-label="Main navigation">
//           <button className={tab === 'group' ? 'active' : ''} aria-current={tab === 'group' ? 'page' : undefined} onClick={() => setTab('group')}><CalendarCheck size={18} /> <span>Group check-in</span></button>
//           <button className={tab === 'personal' ? 'active' : ''} aria-current={tab === 'personal' ? 'page' : undefined} onClick={() => setTab('personal')}><Flame size={18} /> <span>Personal habits</span></button>
//           <button className={tab === 'leaderboard' ? 'active' : ''} aria-current={tab === 'leaderboard' ? 'page' : undefined} onClick={() => setTab('leaderboard')}><Trophy size={18} /> <span>Leaderboard</span></button>
//         </nav>
//         {msg && <div className="feedback banner" role="status">{msg}<button onClick={() => setMsg('')} aria-label="Dismiss message">×</button></div>}
//         {tab !== 'leaderboard' && <section className="panel calendar-panel">
//           <div className="section-heading calendar-heading"><div><span className="eyebrow">YOUR JOURNEY</span><h2><CalendarCheck size={23} /> Tracking calendar</h2><p className="muted">Choose a date to view or update your check-ins.</p></div>
//             <div className="calendar-navigation"><button onClick={() => changeMonth(-1)} disabled={!canGoPrevious} aria-label="Previous month"><ChevronLeft size={19} /></button><strong>{calendarDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</strong><button onClick={() => changeMonth(1)} disabled={!canGoNext} aria-label="Next month"><ChevronRight size={19} /></button></div>
//           </div>
//           <div className="calendar-grid">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div className="calendar-weekday" key={day}>{day}</div>)}
//             {calendarCells.map((day, index) => {
//               if (day === null) return <div className="calendar-empty" key={'empty-' + index} />;
//               const date = dateString(new Date(calendarYear, calendarMonthIndex, day));
//               const selectable = isDateSelectable(date); const selected = selectedDate === date; const hasEntry = entryDates.has(date);
//               return <button key={date} type="button" className={['calendar-day', selected ? 'selected' : '', !selectable ? 'disabled' : '', hasEntry ? 'has-entry' : '', date === today ? 'today' : ''].join(' ')} disabled={!selectable} onClick={() => selectDate(date)} aria-label={`${formatDate(date)}${hasEntry ? ', entry saved' : ''}`} aria-pressed={selected} title={hasEntry ? 'Entry saved' : selectable ? 'Select date' : 'Unavailable'}>{day}{hasEntry && <span className="calendar-dot" />}</button>;
//             })}
//           </div>
//           <div className="calendar-legend"><span><i className="legend-selected" /> Selected</span><span><i className="legend-entry" /> Saved entry</span><span><i className="legend-disabled" /> Unavailable</span></div>
//           <div className="selected-date-info"><div><small>SELECTED DATE</small><strong>{selectedDateLabel}</strong></div><span className={'date-status' + (selectedDateAllowed ? ' available' : '')}>{!trackingStarted ? 'Not started yet' : selectedDateAllowed ? '● Available to log' : 'Outside logging window'}</span></div>
//           {!trackingStarted && <p className="muted">Your first check-in opens on 1 December 2026.</p>}
//         </section>}
//         {tab === 'group' && <div className="content-grid"><div className="main-column">
//           <section className="panel checkin-panel"><div className="section-heading"><div><span className="eyebrow">DAILY PRACTICE</span><h2>Group check-in</h2><p className="muted">A little progress is still progress.</p></div><span className="date-chip">{formatDate(selectedDate)}</span></div>
//             {!selectedDateAllowed && <p className="date-warning">This date is not available for logging. You can log today and the previous six days, starting 1 December 2026.</p>}
            
//             <label className="habit-row">
//   <span className="habit-icon">
//     <MoonStar size={21} />
//   </span>

//   <span className="habit-text">
//     <b>Fajr</b>
//     <small>Extra bonus for completing Fajr</small>
//   </span>

//   <span className="points">+5 pts</span>

//   <input
//     type="checkbox"
//     checked={checks.fajr}
//     disabled={!selectedDateAllowed || busy}
//     onChange={e =>
//       setChecks(prev => ({
//         ...prev,
//         fajr: e.target.checked
//       }))
//     }
//   />
// </label>
//             <div className="habit-row"><div className="habit-icon"><MoonStar size={21} /></div><div className="habit-text"><b>Daily Salah</b><small>One point per prayer</small></div><select aria-label="Number of prayers" value={prayer} disabled={!selectedDateAllowed || busy} onChange={e => setPrayer(Number(e.target.value))}>{[0, 1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} / 5</option>)}</select></div>
//             {([['quran', 'Quran', 'Completed your recitation', BookOpen], ['exercise', 'Exercise', 'Moved your body today', Dumbbell], ['reading', 'Reading', 'Read at least 1-2 pages', BookOpen]] as const).map(([key, title, subtitle, Icon]) => <label className="habit-row" key={key}><span className="habit-icon"><Icon size={21} /></span><span className="habit-text"><b>{title}</b><small>{subtitle}</small></span><span className="points">+5 pts</span><input type="checkbox" checked={checks[key]} disabled={!selectedDateAllowed || busy} onChange={e => setChecks(prev => ({ ...prev, [key]: e.target.checked }))} /></label>)}
//             <details className="reflection"><summary>Additional reflection <span>Optional</span></summary><label><input type="checkbox" checked={checks.chores} disabled={!selectedDateAllowed || busy} onChange={e => setChecks(prev => ({ ...prev, chores: e.target.checked }))} /> Helped with chores</label><label><input type="checkbox" checked={checks.sleptAfterFajr} disabled={!selectedDateAllowed || busy} onChange={e => setChecks(prev => ({ ...prev, sleptAfterFajr: e.target.checked }))} /> Slept after Fajr</label><textarea aria-label="Reflection notes" placeholder="What went well today?" value={notes} disabled={!selectedDateAllowed || busy} onChange={e => setNotes(e.target.value)} /></details>
//             <button className="primary" disabled={!selectedDateAllowed || busy} onClick={saveEntry}><Check size={18} /> {busy ? 'Saving…' : 'Save check-in'}</button>
//             {selectedDate !== today && selectedDateAllowed && <p className="muted backdate-note"> Eligible backdated entries earn full leaderboard points.</p>}
//           </section>
//           <section className="panel recent-panel"><div className="section-heading"><h2>Recent entries</h2><span className="soft-badge">Last 7</span></div>{entries.length === 0 ? <p className="empty-state">Your check-ins will appear here.</p> : [...entries].sort((a, b) => b.entryDate.localeCompare(a.entryDate)).slice(0, 7).map(entry => <button className="entry-line" key={entry.id} onClick={() => { setSelectedDate(entry.entryDate); setCalendarMonth(monthString(entry.entryDate)); }}><span><CalendarCheck size={17} /> {formatDate(entry.entryDate)}</span><b>{entry.points}/25</b></button>)}</section>
//         </div><aside className="side-column"><section className="score"><span className="eyebrow">{selectedDate === today ? "TODAY'S GROUP SCORE" : 'SELECTED DAY SCORE'}</span><div className="score-number">{total}<span>/25</span></div><div className="score-progress"><span style={{ width: `${Math.min(100, total / 25 * 100)}%` }} /></div><p>{total === 25? 'Wonderful! You completed every scored activity.' : 'Every step counts. Keep showing up.'}</p><div className="score-foot"><Sparkles size={16} /> {Math.round(total / 25 * 100)}% complete</div></section><section className="aside-tip"><Leaf size={22} /><h3>Consistency over perfection</h3><p>Focus on showing up each day. Small efforts become meaningful habits.</p></section></aside></div>}
//         {tab === 'personal' && <div className="personal-layout"><section className="panel create-panel"><span className="eyebrow">MAKE IT PERSONAL</span><h2>Create a habit</h2><p className="muted">Your personal habits and check-ins are private.</p><label>Habit name<input placeholder="e.g. Read 10 pages" value={newHabit.name} onChange={e => setNewHabit({ ...newHabit, name: e.target.value })} /></label><label>Description (optional)<input placeholder="What are you working toward?" value={newHabit.description} onChange={e => setNewHabit({ ...newHabit, description: e.target.value })} /></label><label>Habit type<select value={newHabit.type} onChange={e => setNewHabit({ ...newHabit, type: e.target.value as 'BUILD' | 'QUIT' })}><option value="QUIT">Quit a habit</option><option value="BUILD">Build a habit</option></select></label><button className="primary" disabled={!selectedDateAllowed || !newHabit.name.trim() || busy} onClick={createHabit}><Plus size={18} /> Create habit</button><p className="muted">Starts on {selectedDateLabel}.</p></section><div className="habit-cards">{habits.length === 0 && <section className="panel empty-state">No personal habits yet. Create one to begin.</section>}{habits.map(habit => { const checkin = habit.checkins?.find(c => c.date === selectedDate); return <section className="panel habitcard" key={habit.id}><div className="cardhead"><div><span className="eyebrow">{habit.type === 'QUIT' ? 'QUIT HABIT' : 'BUILD HABIT'}</span><h2>{habit.name}</h2><p className="muted">{habit.description}</p></div><button className="icon-button delete" aria-label={`Delete ${habit.name}`} onClick={() => removeHabit(habit.id)} disabled={busy}><Trash2 size={18} /></button></div><div className="streak"><div><Flame size={19} /><strong>{habit.currentStreak}</strong><small>Current streak</small></div><div><Trophy size={19} /><strong>{habit.longestStreak}</strong><small>Best streak</small></div><div><Check size={19} /><strong>{habit.completionPercent}%</strong><small>Completion</small></div></div><div className="bar"><span style={{ width: `${Math.max(0, Math.min(100, habit.completionPercent))}%` }} /></div><p className="muted">{habit.successfulDays} successful days out of {habit.daysTracked} tracked</p><p className="selected-habit-date">{selectedDateLabel} · <b>{checkin ? checkin.successful ? 'Successful' : 'Missed' : 'Not logged'}</b></p><div className="actions"><button className="yes" disabled={!selectedDateAllowed || busy} onClick={() => mark(habit, true)}><Check size={16} /> Successful</button><button className="no" disabled={!selectedDateAllowed || busy} onClick={() => mark(habit, false)}>Mark missed</button></div><small className="muted">Backdated check-ins may update your streak.</small></section>; })}</div></div>}
//         {tab === 'leaderboard' && <section className="panel leaderboard-panel"><div className="section-heading"><div><span className="eyebrow">GROW TOGETHER</span><h2><Trophy size={24} /> Group leaderboard</h2><p className="muted">Only eligible group check-ins count. Personal habits stay private.</p></div><div className="switch period-switch"><button className={period === 'month' ? 'on' : ''} onClick={() => setPeriod('month')}>This month</button><button className={period === 'year' ? 'on' : ''} onClick={() => setPeriod('year')}>This year</button></div></div><div className="reward"><Trophy size={25} /><span><b>₹500 Amazon Gift Card</b><small>First-place reward</small></span></div>{board.length === 0 ? <p className="empty-state">No eligible leaderboard entries yet.</p> : board.map((person, index) => <div className={'leader-row' + (person.userId === user.id ? ' me' : '')} key={person.userId}><span className={'rank rank-' + (index + 1)}>{index + 1}</span><span className="leader-person"><b>{person.userId === user.id ? 'You' : person.name}</b><small>{person.days} days logged</small></span><strong>{person.points} <small>pts</small></strong></div>)}</section>}
//         <footer>اللهم أعنّا على ذكرك وشكرك وحسن عبادتك</footer>
//       </main>
//     </>
//   );
// }


import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { BookOpen, CalendarCheck, Check, ChevronLeft, ChevronRight, Dumbbell, Flame, LogOut, MoonStar, Plus, Trophy, Trash2, Sparkles, Leaf } from 'lucide-react';
import './style.css';

const API = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8080' : 'https://streako.duckdns.org');
const APP_START_DATE = '2026-12-01';
const MAX_BACKDATE_DAYS = 6;

type User = { id: number; name: string; email: string; token: string };
type Checkin = { date: string; successful: boolean; note: string };
type Habit = { id: number; name: string; description: string; type: 'BUILD' | 'QUIT'; currentStreak: number; longestStreak: number; completionPercent: number; successfulDays: number; daysTracked: number; checkins: Checkin[] };
type Entry = { id: number; entryDate: string; prayer: number; fajr: boolean; quran: boolean; exercise: boolean; reading: boolean; chores: boolean; sleptAfterFajr: boolean; notes: string; points: number };
type Leader = { userId: number; name: string; days: number; points: number };
type Checks = Pick<Entry, 'fajr' | 'quran' | 'exercise' | 'reading' | 'chores' | 'sleptAfterFajr'>;
const emptyChecks: Checks = { fajr: false, quran: false, exercise: false, reading: false, chores: false, sleptAfterFajr: false };

const dateString = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const parseDate = (value: string) => { const [y, m, d] = value.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (value: string, days: number) => { const date = parseDate(value); date.setDate(date.getDate() + days); return dateString(date); };
const monthString = (value: string) => value.slice(0, 7);
const formatDate = (value: string) => parseDate(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const getToday = () => {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const value = (type: string) => parts.find(part => part.type === type)?.value ?? '';
  return `${value('year')}-${value('month')}-${value('day')}`;
};

async function request(path: string, token: string, options: RequestInit = {}) {
  const response = await fetch(API + path, { ...options, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...options.headers } });
  const text = await response.text();
  let data: any = null;
  if (text) { try { data = JSON.parse(text); } catch { throw new Error('Unexpected server response'); } }
  if (!response.ok) throw new Error(data?.message || data?.error || `Request failed (${response.status})`);
  return data;
}

export default function App() {
  const [user, setUser] = useState<User | null>(() => { try { const saved = localStorage.getItem('barakah-user'); return saved ? JSON.parse(saved) : null; } catch { return null; } });
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [tab, setTab] = useState<'group' | 'personal' | 'leaderboard'>('group');
  const [prayer, setPrayer] = useState(0);
  const [checks, setChecks] = useState<Checks>(emptyChecks);
  const [notes, setNotes] = useState('');
  const [entries, setEntries] = useState<Entry[]>([]);
  const [board, setBoard] = useState<Leader[]>([]);
  const [period, setPeriod] = useState<'month' | 'year'>('month');
  const [habits, setHabits] = useState<Habit[]>([]);
  const [newHabit, setNewHabit] = useState<{ name: string; description: string; type: 'BUILD' | 'QUIT' }>({ name: '', description: '', type: 'QUIT' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [fajrReaction, setFajrReaction] = useState(false);
  const [fajrReactionId, setFajrReactionId] = useState(0);
  const [today, setToday] = useState(getToday);
  const [selectedDate, setSelectedDate] = useState(() => getToday() < APP_START_DATE ? APP_START_DATE : getToday());
  const [calendarMonth, setCalendarMonth] = useState(() => monthString(getToday() < APP_START_DATE ? APP_START_DATE : getToday()));

  useEffect(() => { const timer = window.setInterval(() => setToday(getToday()), 60_000); return () => window.clearInterval(timer); }, []);
  useEffect(() => {
    if (!fajrReaction) return;
    const timer = window.setTimeout(() => setFajrReaction(false), 2000);
    return () => window.clearTimeout(timer);
  }, [fajrReaction, fajrReactionId]);

  function handleFajrChange(checked: boolean) {
    setChecks(prev => ({ ...prev, fajr: checked }));
    if (checked) { setFajrReactionId(id => id + 1); setFajrReaction(true); }
    else setFajrReaction(false);
  }

  const trackingStarted = today >= APP_START_DATE;
  const earliestAllowed = today < APP_START_DATE ? APP_START_DATE : [APP_START_DATE, addDays(today, -MAX_BACKDATE_DAYS)].sort().reverse()[0];
  const isDateSelectable = (date: string) => date >= earliestAllowed && date >= APP_START_DATE && date <= today;
  const selectedDateAllowed = isDateSelectable(selectedDate);
  const total = prayer + 5 * Number(checks.fajr) + 5 * Number(checks.quran) + 5 * Number(checks.exercise) + 5 * Number(checks.reading);
  const calendarDate = parseDate(calendarMonth + '-01');
  const calendarYear = calendarDate.getFullYear();
  const calendarMonthIndex = calendarDate.getMonth();
  const daysInMonth = new Date(calendarYear, calendarMonthIndex + 1, 0).getDate();
  const calendarCells = useMemo(() => [...Array(parseDate(calendarMonth + '-01').getDay()).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)] as (number | null)[], [calendarMonth, daysInMonth]);
  const canGoPrevious = calendarMonth > monthString(APP_START_DATE);
  const canGoNext = calendarMonth < monthString(today);
  const entryDates = useMemo(() => new Set(entries.map(e => e.entryDate)), [entries]);
  const selectedDateLabel = formatDate(selectedDate);

  const changeMonth = (amount: number) => {
    const date = parseDate(calendarMonth + '-01'); date.setMonth(date.getMonth() + amount);
    const next = monthString(dateString(date));
    if (next >= monthString(APP_START_DATE) && next <= monthString(today)) setCalendarMonth(next);
  };
  const selectDate = (date: string) => { if (isDateSelectable(date)) { setSelectedDate(date); setFajrReaction(false); setMsg(''); } };

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('token');
    if (!token) return;
    fetch(API + '/api/me', { headers: { Authorization: 'Bearer ' + token } })
      .then(async response => { if (!response.ok) throw new Error('Google sign-in failed'); return response.json(); })
      .then(me => { const loggedInUser = { ...me, token }; setUser(loggedInUser); localStorage.setItem('barakah-user', JSON.stringify(loggedInUser)); window.history.replaceState({}, '', window.location.pathname); })
      .catch(() => setMsg('Google sign-in could not be completed. Please try again.'));
  }, []);

  async function auth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMsg('');
    try {
      const response = await fetch(API + '/api/auth/' + mode, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.message || 'Authentication failed');
      setUser(data); localStorage.setItem('barakah-user', JSON.stringify(data)); setMsg('');
    } catch (error) { setMsg(error instanceof Error ? error.message : 'Authentication failed'); }
    finally { setBusy(false); }
  }
  function logout() { localStorage.removeItem('barakah-user'); setUser(null); setEntries([]); setHabits([]); setBoard([]); setMsg(''); setFajrReaction(false); }

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    Promise.all([request('/api/group/entries', user.token), request('/api/personal/habits', user.token), request('/api/group/leaderboard?period=' + period, user.token)])
      .then(([groupEntries, personalHabits, leaderboard]) => { if (!cancelled) { setEntries(groupEntries); setHabits(personalHabits); setBoard(leaderboard); } })
      .catch(error => { if (!cancelled) setMsg(error.message); });
    return () => { cancelled = true; };
  }, [user, period]);

  async function reload() {
    if (!user) return;
    const [groupEntries, personalHabits, leaderboard] = await Promise.all([request('/api/group/entries', user.token), request('/api/personal/habits', user.token), request('/api/group/leaderboard?period=' + period, user.token)]);
    setEntries(groupEntries); setHabits(personalHabits); setBoard(leaderboard);
  }

  useEffect(() => {
    const entry = entries.find(item => item.entryDate === selectedDate);
    setPrayer(entry?.prayer ?? 0);
    setChecks({ fajr: entry?.fajr ?? false, quran: entry?.quran ?? false, exercise: entry?.exercise ?? false, reading: entry?.reading ?? false, chores: entry?.chores ?? false, sleptAfterFajr: entry?.sleptAfterFajr ?? false });
    setNotes(entry?.notes ?? '');
  }, [selectedDate, entries]);

  async function perform(action: () => Promise<unknown>, success: string) {
    if (busy || !user) return;
    setBusy(true); setMsg('');
    try { await action(); await reload(); setMsg(success); }
    catch (error) { setMsg(error instanceof Error ? error.message : 'Something went wrong'); }
    finally { setBusy(false); }
  }
  function saveEntry() {
    if (!user || !selectedDateAllowed) return;
    perform(() => request('/api/group/entries', user.token, { method: 'PUT', body: JSON.stringify({ entryDate: selectedDate, prayer, ...checks, dayStarted: null, dayEnded: null, notes }) }), 'Check-in saved. Leaderboard points updated!');
  }
  function createHabit() {
    if (!user || !selectedDateAllowed || !newHabit.name.trim()) return;
    perform(async () => { await request('/api/personal/habits', user.token, { method: 'POST', body: JSON.stringify({ ...newHabit, name: newHabit.name.trim(), startDate: selectedDate }) }); setNewHabit({ name: '', description: '', type: 'QUIT' }); }, 'Personal habit created.');
  }
  function mark(habit: Habit, success: boolean) {
    if (!user || !selectedDateAllowed) return;
    perform(() => request(`/api/personal/habits/${habit.id}/checkins`, user.token, { method: 'PUT', body: JSON.stringify({ date: selectedDate, successful: success, note: '' }) }), selectedDate === today ? 'Habit check-in saved.' : 'Backdated habit check-in saved. Your streak has been updated.');
  }
  function removeHabit(id: number) {
    if (!user || !window.confirm('Delete this personal habit and its history?')) return;
    perform(() => request(`/api/personal/habits/${id}`, user.token, { method: 'DELETE' }), 'Habit deleted.');
  }

  if (!user) return <main className="auth"><section className="authbox">
    <div className="brandmark">☾</div><span className="eyebrow">INTENTION · CONSISTENCY · GROWTH</span><h1>Barakah</h1><p>Small steps. Steady growth.</p>
    <div className="switch" role="group" aria-label="Authentication mode"><button type="button" className={mode === 'login' ? 'on' : ''} onClick={() => { setMode('login'); setMsg(''); }}>Sign in</button><button type="button" className={mode === 'register' ? 'on' : ''} onClick={() => { setMode('register'); setMsg(''); }}>Create account</button></div>
    <form onSubmit={auth} className="auth-form">
      {mode === 'register' && <label>Your name<input required autoComplete="name" placeholder="Your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>}
      <label>Email address<input required type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
      <label>Password<input required minLength={8} type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="At least 8 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></label>
      <button className="primary" disabled={busy} type="submit">{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
    </form><div className="divider"><span>or</span></div><a className="google" href={API + '/oauth2/authorization/google'}>Continue with Google</a>
    {msg && <p className="feedback" role="status">{msg}</p>}<small className="hint">Google sign-in requires OAuth credentials configured on the backend.</small>
  </section></main>;

  return <><header className="topbar"><div className="topbar-inner"><div className="logo"><span className="logo-icon">☾</span> Barakah</div><div className="account"><span className="avatar">{user.name?.charAt(0)?.toUpperCase() || 'U'}</span><span className="account-name">{user.name}</span><button className="icon-button logout" onClick={logout} aria-label="Log out" title="Log out"><LogOut size={18} /></button></div></div></header>
    <main className="wrap">
      <section className="hero"><div><span className="eyebrow">ASSALAMU ALAIKUM</span><h1>Small steps.<br /><em>Steady growth.</em></h1><p>Build consistency, one meaningful day at a time.</p><div className="launch-pill"><CalendarCheck size={15} /> Journey started 1 December 2026</div></div><div className="hero-art" aria-hidden="true"><span>☾</span><i>✦</i></div></section>
      <nav className="tabs" aria-label="Main navigation">
        <button className={tab === 'group' ? 'active' : ''} aria-current={tab === 'group' ? 'page' : undefined} onClick={() => setTab('group')}><CalendarCheck size={18} /> <span>Group check-in</span></button>
        <button className={tab === 'personal' ? 'active' : ''} aria-current={tab === 'personal' ? 'page' : undefined} onClick={() => setTab('personal')}><Flame size={18} /> <span>Personal habits</span></button>
        <button className={tab === 'leaderboard' ? 'active' : ''} aria-current={tab === 'leaderboard' ? 'page' : undefined} onClick={() => setTab('leaderboard')}><Trophy size={18} /> <span>Leaderboard</span></button>
      </nav>
      {msg && <div className="feedback banner" role="status">{msg}<button onClick={() => setMsg('')} aria-label="Dismiss message">×</button></div>}
      {tab !== 'leaderboard' && <section className="panel calendar-panel">
        <div className="section-heading calendar-heading"><div><span className="eyebrow">YOUR JOURNEY</span><h2><CalendarCheck size={23} /> Tracking calendar</h2><p className="muted">Choose a date to view or update your check-ins.</p></div><div className="calendar-navigation"><button onClick={() => changeMonth(-1)} disabled={!canGoPrevious} aria-label="Previous month"><ChevronLeft size={19} /></button><strong>{calendarDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</strong><button onClick={() => changeMonth(1)} disabled={!canGoNext} aria-label="Next month"><ChevronRight size={19} /></button></div></div>
        <div className="calendar-grid">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div className="calendar-weekday" key={day}>{day}</div>)}
          {calendarCells.map((day, index) => {
            if (day === null) return <div className="calendar-empty" key={'empty-' + index} />;
            const date = dateString(new Date(calendarYear, calendarMonthIndex, day));
            const selectable = isDateSelectable(date); const selected = selectedDate === date; const hasEntry = entryDates.has(date);
            return <button key={date} type="button" className={['calendar-day', selected ? 'selected' : '', !selectable ? 'disabled' : '', hasEntry ? 'has-entry' : '', date === today ? 'today' : ''].join(' ')} disabled={!selectable} onClick={() => selectDate(date)} aria-label={`${formatDate(date)}${hasEntry ? ', entry saved' : ''}`} aria-pressed={selected} title={hasEntry ? 'Entry saved' : selectable ? 'Select date' : 'Unavailable'}>{day}{hasEntry && <span className="calendar-dot" />}</button>;
          })}
        </div>
        <div className="calendar-legend"><span><i className="legend-selected" /> Selected</span><span><i className="legend-entry" /> Saved entry</span><span><i className="legend-disabled" /> Unavailable</span></div>
        <div className="selected-date-info"><div><small>SELECTED DATE</small><strong>{selectedDateLabel}</strong></div><span className={'date-status' + (selectedDateAllowed ? ' available' : '')}>{!trackingStarted ? 'Not started yet' : selectedDateAllowed ? '● Available to log' : 'Outside logging window'}</span></div>
        {!trackingStarted && <p className="muted">Your first check-in opens on 1 December 2026.</p>}
      </section>}
      {tab === 'group' && <div className="content-grid"><div className="main-column">
        <section className="panel checkin-panel"><div className="section-heading"><div><span className="eyebrow">DAILY PRACTICE</span><h2>Group check-in</h2><p className="muted">A little progress is still progress.</p></div><span className="date-chip">{formatDate(selectedDate)}</span></div>
          {!selectedDateAllowed && <p className="date-warning">This date is not available for logging. You can log today and the previous six days, starting 1 December 2026.</p>}
          <div className="fajr-container">
            <label className="habit-row fajr-row"><span className="habit-icon"><MoonStar size={21} /></span><span className="habit-text"><b>Fajr</b><small>Extra bonus for completing Fajr</small></span><span className="points">+5 pts</span><input type="checkbox" checked={checks.fajr} disabled={!selectedDateAllowed || busy} onChange={e => handleFajrChange(e.target.checked)} /></label>
            {fajrReaction && <div key={fajrReactionId} className="fajr-reaction" role="status"><Sparkles size={18} /><span><strong>Masha Allah!</strong><small>+5 bonus points</small></span></div>}
          </div>
          <div className="habit-row"><div className="habit-icon"><MoonStar size={21} /></div><div className="habit-text"><b>Daily Salah</b><small>One point per prayer</small></div><select aria-label="Number of prayers" value={prayer} disabled={!selectedDateAllowed || busy} onChange={e => setPrayer(Number(e.target.value))}>{[0, 1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} / 5</option>)}</select></div>
          {([['quran', 'Quran', 'Completed your recitation', BookOpen], ['exercise', 'Exercise', 'Moved your body today', Dumbbell], ['reading', 'Reading', 'Read at least 1-2 pages', BookOpen]] as const).map(([key, title, subtitle, Icon]) => <label className="habit-row" key={key}><span className="habit-icon"><Icon size={21} /></span><span className="habit-text"><b>{title}</b><small>{subtitle}</small></span><span className="points">+5 pts</span><input type="checkbox" checked={checks[key]} disabled={!selectedDateAllowed || busy} onChange={e => setChecks(prev => ({ ...prev, [key]: e.target.checked }))} /></label>)}
          <details className="reflection"><summary>Additional reflection <span>Optional</span></summary><label><input type="checkbox" checked={checks.chores} disabled={!selectedDateAllowed || busy} onChange={e => setChecks(prev => ({ ...prev, chores: e.target.checked }))} /> Helped with chores</label><label><input type="checkbox" checked={checks.sleptAfterFajr} disabled={!selectedDateAllowed || busy} onChange={e => setChecks(prev => ({ ...prev, sleptAfterFajr: e.target.checked }))} /> Slept after Fajr</label><textarea aria-label="Reflection notes" placeholder="What went well today?" value={notes} disabled={!selectedDateAllowed || busy} onChange={e => setNotes(e.target.value)} /></details>
          <button className="primary" disabled={!selectedDateAllowed || busy} onClick={saveEntry}><Check size={18} /> {busy ? 'Saving…' : 'Save check-in'}</button>
          {selectedDate !== today && selectedDateAllowed && <p className="muted backdate-note">Eligible backdated entries earn full leaderboard points.</p>}
        </section>
        <section className="panel recent-panel"><div className="section-heading"><h2>Recent entries</h2><span className="soft-badge">Last 7</span></div>{entries.length === 0 ? <p className="empty-state">Your check-ins will appear here.</p> : [...entries].sort((a, b) => b.entryDate.localeCompare(a.entryDate)).slice(0, 7).map(entry => <button className="entry-line" key={entry.id} onClick={() => { setFajrReaction(false); setSelectedDate(entry.entryDate); setCalendarMonth(monthString(entry.entryDate)); }}><span><CalendarCheck size={17} /> {formatDate(entry.entryDate)}</span><b>{entry.points}/25</b></button>)}</section>
      </div><aside className="side-column"><section className="score"><span className="eyebrow">{selectedDate === today ? "TODAY'S GROUP SCORE" : 'SELECTED DAY SCORE'}</span><div className="score-number">{total}<span>/25</span></div><div className="score-progress"><span style={{ width: `${Math.min(100, total / 25 * 100)}%` }} /></div><p>{total === 25 ? 'Wonderful! You completed every scored activity.' : 'Every step counts. Keep showing up.'}</p><div className="score-foot"><Sparkles size={16} /> {Math.round(total / 25 * 100)}% complete</div></section><section className="aside-tip"><Leaf size={22} /><h3>Consistency over perfection</h3><p>Focus on showing up each day. Small efforts become meaningful habits.</p></section></aside></div>}
      {tab === 'personal' && <div className="personal-layout"><section className="panel create-panel"><span className="eyebrow">MAKE IT PERSONAL</span><h2>Create a habit</h2><p className="muted">Your personal habits and check-ins are private.</p><label>Habit name<input placeholder="e.g. Read 10 pages" value={newHabit.name} onChange={e => setNewHabit({ ...newHabit, name: e.target.value })} /></label><label>Description (optional)<input placeholder="What are you working toward?" value={newHabit.description} onChange={e => setNewHabit({ ...newHabit, description: e.target.value })} /></label><label>Habit type<select value={newHabit.type} onChange={e => setNewHabit({ ...newHabit, type: e.target.value as 'BUILD' | 'QUIT' })}><option value="QUIT">Quit a habit</option><option value="BUILD">Build a habit</option></select></label><button className="primary" disabled={!selectedDateAllowed || !newHabit.name.trim() || busy} onClick={createHabit}><Plus size={18} /> Create habit</button><p className="muted">Starts on {selectedDateLabel}.</p></section><div className="habit-cards">{habits.length === 0 && <section className="panel empty-state">No personal habits yet. Create one to begin.</section>}{habits.map(habit => { const checkin = habit.checkins?.find(c => c.date === selectedDate); return <section className="panel habitcard" key={habit.id}><div className="cardhead"><div><span className="eyebrow">{habit.type === 'QUIT' ? 'QUIT HABIT' : 'BUILD HABIT'}</span><h2>{habit.name}</h2><p className="muted">{habit.description}</p></div><button className="icon-button delete" aria-label={`Delete ${habit.name}`} onClick={() => removeHabit(habit.id)} disabled={busy}><Trash2 size={18} /></button></div><div className="streak"><div><Flame size={19} /><strong>{habit.currentStreak}</strong><small>Current streak</small></div><div><Trophy size={19} /><strong>{habit.longestStreak}</strong><small>Best streak</small></div><div><Check size={19} /><strong>{habit.completionPercent}%</strong><small>Completion</small></div></div><div className="bar"><span style={{ width: `${Math.max(0, Math.min(100, habit.completionPercent))}%` }} /></div><p className="muted">{habit.successfulDays} successful days out of {habit.daysTracked} tracked</p><p className="selected-habit-date">{selectedDateLabel} · <b>{checkin ? checkin.successful ? 'Successful' : 'Missed' : 'Not logged'}</b></p><div className="actions"><button className="yes" disabled={!selectedDateAllowed || busy} onClick={() => mark(habit, true)}><Check size={16} /> Successful</button><button className="no" disabled={!selectedDateAllowed || busy} onClick={() => mark(habit, false)}>Mark missed</button></div><small className="muted">Backdated check-ins may update your streak.</small></section>; })}</div></div>}
      {tab === 'leaderboard' && <section className="panel leaderboard-panel"><div className="section-heading"><div><span className="eyebrow">GROW TOGETHER</span><h2><Trophy size={24} /> Group leaderboard</h2><p className="muted">Only eligible group check-ins count. Personal habits stay private.</p></div><div className="switch period-switch"><button className={period === 'month' ? 'on' : ''} onClick={() => setPeriod('month')}>This month</button><button className={period === 'year' ? 'on' : ''} onClick={() => setPeriod('year')}>This year</button></div></div><div className="reward"><Trophy size={25} /><span><b>₹500 Amazon Gift Card</b><small>First-place reward</small></span></div>{board.length === 0 ? <p className="empty-state">No eligible leaderboard entries yet.</p> : board.map((person, index) => <div className={'leader-row' + (person.userId === user.id ? ' me' : '')} key={person.userId}><span className={'rank rank-' + (index + 1)}>{index + 1}</span><span className="leader-person"><b>{person.userId === user.id ? 'You' : person.name}</b><small>{person.days} days logged</small></span><strong>{person.points} <small>pts</small></strong></div>)}</section>}
      <footer>اللهم أعنّا على ذكرك وشكرك وحسن عبادتك</footer>
    </main>
  </>;
}

