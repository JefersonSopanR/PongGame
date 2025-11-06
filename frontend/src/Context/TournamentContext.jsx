import { ComponentContext } from "./ComponentsContext";
import { AuthContext } from "./AuthContext";
import {useState, useEffect, createContext, useContext} from 'react'

export const TournamentContext = createContext(null);

export function TournamentContextProvider({children}) {
    const {socket} = useContext(ComponentContext)
    const {user} = useContext(AuthContext);
    
    // Properly parse localStorage
    const [currentTournament, setCurrentTournament] = useState(() => {
        try {
            const stored = localStorage.getItem("currentTournament");
            if (!stored) return null;
            
            // Check if it's corrupted data
            if (stored === "[object Object]") {
                localStorage.removeItem("currentTournament");
                return null;
            }
            
            return JSON.parse(stored);
        } catch (error) {
            // If JSON.parse fails, clear the corrupted data
            console.error("Failed to parse tournament from localStorage:", error);
            localStorage.removeItem("currentTournament");
            return null;
        }
    });

    const [tournamentReady, setTournamentReady] = useState(() => {
        return localStorage.getItem("tournamentReady") === "true";
    });
    
    const [tournamentJustStarted, setTournamentJustStarted] = useState(() => {
        return localStorage.getItem("tournamentJustStarted") === "true";
    });
    
    const [tournamentGame, setTournamentGame] = useState(null);

    useEffect(() => {
        if (!socket || !user) return;

        const handleCurrentTournament = (tournament) => {
            console.log("Received tournament:", tournament);
            setCurrentTournament(tournament);
            
            // Check if tournament is ready (full) or if it started
            if (tournament && tournament.players) {
                const isFull = tournament.players.length === Number(tournament.numberOfPlayers);
                if (isFull || tournament.tournamentStarted) {
                    localStorage.setItem("tournamentReady", "true");
                    localStorage.setItem("currentTournament", JSON.stringify(tournament)); // Save 'tournament just if it is ready' to localstorage to persist reloads
                    setTournamentReady(true);;
                    socket.emit("startTournamentNow", tournament.id);
                }
            } else if (tournament === null) {
                // Player left tournament or tournament doesn't exist
                //Clean localStorage
                localStorage.removeItem("tournamentReady");
                localStorage.removeItem("currentTournament");
                localStorage.removeItem("tournamentJustStarted");
                setTournamentJustStarted(false);
                setTournamentReady(false);
            }
        }

        const handleTournamentJustStarted = (showDelay) => {
            setTournamentJustStarted(showDelay);
            if (showDelay)
                localStorage.setItem("tournamentJustStarted", "true");
            else 
                localStorage.removeItem("tournamentJustStarted");
        }

        const handletournamentGameUpdate = (tournamentGameRoom) => {
            setTournamentGame(tournamentGameRoom);
        }

        const handletournamentGameFinish = () => {
            setTournamentGame(null);
        }

        const handleNotifyPlayersTournamentGameEnded = (tournamentGameRoomId, winnerId) => {
            socket.emit("closeTournamentGame", tournamentGameRoomId, winnerId)
        }

        socket.on("getCurrentTournament", handleCurrentTournament);
        socket.on("tournamentJustStarted", handleTournamentJustStarted)
        socket.on("tournamentGameUpdate", handletournamentGameUpdate)
        socket.on("tournamentGameFinish", handletournamentGameFinish)
        socket.on("notifyPlayersTournamentGameEnded", handleNotifyPlayersTournamentGameEnded)

        return () => {
            socket.off("getCurrentTournament", handleCurrentTournament)
            socket.off("tournamentJustStarted", handleTournamentJustStarted)
            socket.off("tournamentGameUpdate", handletournamentGameUpdate)
            socket.off("tournamentGameFinish", handletournamentGameFinish)
            socket.off("notifyPlayersTournamentGameEnded", handleNotifyPlayersTournamentGameEnded)
        }
    }, [socket, user])


    return (
        <TournamentContext.Provider value={{tournamentReady, setTournamentReady, currentTournament, tournamentJustStarted, tournamentGame}}>
            {children}
        </TournamentContext.Provider>
    )
}