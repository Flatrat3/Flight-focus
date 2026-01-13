const DB_KEY = 'pomodoro_flights';

export const db = {
    addSession: (session) => {
        const sessions = db.getSessions();
        const newSession = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            ...session
        };
        sessions.push(newSession);
        localStorage.setItem(DB_KEY, JSON.stringify(sessions));
        return newSession;
    },

    getSessions: () => {
        const data = localStorage.getItem(DB_KEY);
        return data ? JSON.parse(data) : [];
    },

    clearSessions: () => {
        localStorage.removeItem(DB_KEY);
    }
};
