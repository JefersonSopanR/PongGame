import { ComponentContext } from "../Context/ComponentsContext"
import { AuthContext } from "../Context/AuthContext"
import { useContext, useEffect, useRef, useState } from "react"
import Confetti from 'react-confetti'
import { TournamentContext } from "../Context/TournamentContext";


export const Tournaments = () => {
    const {socket} = useContext(ComponentContext);
    const {user} = useContext(AuthContext);
    const [lobbyState, setLobbyState] = useState([]);
    const [createTournamentLog, setCreateTournamentLog] = useState(false)
    const [tournamentNameState, setTournamentNameState] = useState(`${user?.username || ''}'s tournament`)
    const [numOfPlayerState, setNumOfPlayerState] = useState('');
    const {tournamentReady, currentTournament} = useContext(TournamentContext); 

    useEffect( () => {

        if (!socket) return;
        const handleTournamentsLobbies = (tournamentLobbies) => {
            setLobbyState(tournamentLobbies);
            console.log(`tournamentLobbies is: ${lobbyState.length}`)
        }

        socket.emit("CheckTournamentLobbies");
        socket.on("tournamentLobbyInfo", handleTournamentsLobbies)
        return () => {
            socket.off("tournamentLobbyInfo", handleTournamentsLobbies)
        }
    }, [socket])


    const createNewTournament = () => {
        const tournamentName = tournamentNameState.trim();
        if (tournamentName === '') {alert("The tournament name cannot be empty!"); return} 
        else if ((numOfPlayerState !== '4' && numOfPlayerState !== '8' && numOfPlayerState !== '16'  && numOfPlayerState !== '32'  && numOfPlayerState !== '64')) {alert("The number of Players must be (4, 8, 16, ...)"); return}
        const type = "elimination"
        socket.emit("createTournament", tournamentName, numOfPlayerState, type)
        setCreateTournamentLog(false);
    }

    const handleGetOutOfTournament = () => {
        socket.emit("removePlayerFromTournament", user.id, currentTournament.id)
    }

    const showTournamentInfo = (tournament) => {
        const name = tournament.name
        const playersIn = lobbyState.find(lobby => lobby.id === tournament.id)?.players.length;
        //alert(`this is the anme: ${name} this is how many players in: ${playersIn}`)
        socket.emit("joinTournament", tournament.id, tournament.name, user.id)
    }

    const checkNUmOfPlayers = (e) => {
        const value = e.target.value;
        if (value === '' || /^\d+$/.test(value)) {
            if (value.length > 2)
            {
                setNumOfPlayerState(value.slice(0, 2))
                return;
            }
            setNumOfPlayerState(value)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex flex-col items-center py-12 px-4">
            <div className="w-full max-w-3xl mx-auto">
                <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-red-600 to-red-800 mb-10 text-center tracking-tight drop-shadow-lg">Tournaments</h1>
                {
                    (!tournamentReady && createTournamentLog) &&
                    <div className="flex flex-col gap-6 bg-gradient-to-br from-slate-800 via-slate-800 to-slate-700 rounded-xl p-8 shadow-2xl border border-orange-600/10 w-full max-w-md mx-auto">
                        <label className="text-sm text-orange-200 font-semibold mb-2 uppercase tracking-wide">Tournament's Name</label>
                        <input
                            value={tournamentNameState}
                            onChange={(e) => setTournamentNameState(e.target.value)}
                            placeholder="Enter Tournament's Name"
                            className="px-4 py-3 rounded-lg bg-black/70 text-white placeholder-gray-400 border border-orange-600/20 focus:outline-none focus:ring-2 focus:ring-orange-400 font-semibold shadow"
                        />
                        <label className="text-sm text-orange-200 font-semibold mb-2 uppercase tracking-wide">Number of Players</label>
                        <input
                            value={numOfPlayerState}
                            onChange={(e) => checkNUmOfPlayers(e)}
                            className="px-4 py-3 rounded-lg bg-black/70 text-white placeholder-gray-400 border border-orange-600/20 focus:outline-none focus:ring-2 focus:ring-orange-400 font-semibold shadow"
                            placeholder="Number of Players (4, 8, 16, ...)"
                        />
                        <button
                            onClick={() => createNewTournament()}
                            className="w-full py-3 bg-gradient-to-r from-red-700/80 via-red-700 to-red-700/80 hover:from-red-600 hover:via-red-600/95 hover:to-red-600 text-white font-bold rounded-lg shadow-lg transition-all text-lg mt-2"
                        >
                            Create New Tournament
                        </button>
                    </div>
                }
                {(!tournamentReady && !createTournamentLog) &&  (currentTournament  ? (
                    <div className="bg-gradient-to-br from-slate-800 via-slate-700 to-slate-800 border border-orange-600/10 rounded-xl p-8 shadow-2xl mb-8">
                        <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold text-orange-300">{currentTournament.name}</h2>
                            <button onClick={handleGetOutOfTournament} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold shadow transition-all">Leave Tournament</button>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {Array.from({ length: currentTournament.numberOfPlayers }).map((_, index) => {
                                const player = currentTournament.players[index];
                                return player ? (
                                        <div key={index} className={`bg-slate-900 border ${'border-orange-600'} rounded-lg p-4 flex flex-col items-center shadow hover:shadow-red-600/15 transition-all relative`}>
                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mb-2 ${player.host ? 'bg-gradient-to-br from-orange-600 to-red-600 text-white border-2 border-red-500 shadow-lg' : 'bg-slate-800 text-white'}`}>
                                            {player.username[0]?.toUpperCase()}
                                        </div>
                                        <div className={`font-semibold ${player.host ? 'text-orange-300' : 'text-white'}`}>{player.username}</div>
                                        {player.host === true && (
                                            <div className="absolute top-2 right-2 flex items-center gap-1">
                                                <span className="inline-block bg-gradient-to-r from-orange-600 to-red-600 text-white text-xs font-semibold px-2 py-1 rounded border border-red-500 shadow" title="Host">HOST</span>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div key={index} className="bg-slate-800 border border-gray-700 rounded-lg p-4 flex flex-col items-center justify-center text-gray-400 shadow">
                                        <span className="mt-2">Available Seat</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <>
                        {lobbyState.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                                {lobbyState.map((lobby, index) => (
                                    <button onClick={() => showTournamentInfo(lobby)} key={index} className="bg-gradient-to-br from-slate-800 via-slate-800 to-slate-900 border border-orange-600/10 rounded-xl p-6 shadow-xl flex flex-col items-start hover:border-orange-500 hover:shadow-orange-500/10 transition-all">
                                        <div className="text-lg font-bold text-orange-400 mb-2">{lobby.name}</div>
                                        <div className="text-sm text-gray-300">Players: <span className="font-semibold text-white">{lobby.players.length}</span> / {lobby.numberOfPlayers}</div>
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-16">
                                <p className="text-gray-400 text-lg mb-4">No tournaments available. Create one!</p>
                            </div>
                        )}
                        <div className="flex flex-col items-center mt-8">
                            <h2 className="text-2xl font-bold text-red-500/90 mb-4">Create Tournament</h2>
                            <button onClick={() => setCreateTournamentLog(true)} className="px-6 py-3 bg-gradient-to-r from-red-700/80 via-red-700 to-red-700/80 hover:from-orange-600 hover:to-red-500 text-white font-bold rounded-lg shadow-lg transition-all">Create New Tournament</button>
                            <span className="mt-2 text-gray-400">Total lobbies: {lobbyState.length}</span>
                        </div>
                    </>
                ))}
                {
                    tournamentReady &&
                    <TournamentGame currentTournament={currentTournament}/>
                }
            </div>
        </div>
    )
}

const TournamentGame = ({ currentTournament }) => {
    const { user } = useContext(AuthContext);
    const { socket } = useContext(ComponentContext);
    const { tournamentJustStarted, tournamentGame } = useContext(TournamentContext);
    const canvasRef = useRef(null);

    const [currentRound, setCurrentRound] = useState('');
    const [showCloseTournamentButton, setShowCloseTournamentButton] = useState(false);

    // near top of component
    useEffect(() => {
        if (!currentTournament) return;

        const playersCount = currentTournament.players.length;
        let round = '';


        if (playersCount === 1) {
            const IamTheWinner = user.username === currentTournament?.players[0].username;
            if (IamTheWinner)
                round = `CONGRATULATIONS ${currentTournament?.players[0].username} YOU ARE THE WINNER!!!`
            else {
                round = `${currentTournament?.players[0].username} HAS WON THE TOURNAMENT!!!`
            }
            setShowCloseTournamentButton(true);
        }
        else if (playersCount <= 2) round = 'FINAL';
        else if (playersCount <= 4) round = 'SEMIFINALS';
        else if (playersCount <= 8) round = 'QUARTERFINALS';
        else if (playersCount <= 16) round = 'ROUND OF 16';
        else if (playersCount <= 32) round = 'ROUND OF 32';
        else if (playersCount <= 64) round = 'ROUND OF 64';
        else round = `${playersCount}-player bracket`;

        setCurrentRound(round);
    }, [currentTournament?.players.length]);

    useEffect(() => {
        const gameState = tournamentGame?.tournamentGameState || null;
        if (!gameState) {return};
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // center dashed line
        ctx.strokeStyle = "#444";
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 10]);
        ctx.beginPath();
        ctx.moveTo(canvas.width / 2, 0);
        ctx.lineTo(canvas.width / 2, canvas.height);
        ctx.stroke();
        ctx.setLineDash([]);

        // paddles
        ctx.fillStyle = "white";
        ctx.fillRect(
        gameState.player1.x,
        gameState.player1.y,
        gameState.player1.width,
        gameState.player1.height
        );
        ctx.fillRect(
        gameState.player2.x,
        gameState.player2.y,
        gameState.player2.width,
        gameState.player2.height
        );

        // ball
        ctx.beginPath();
        ctx.arc(
        gameState.ball.x,
        gameState.ball.y,
        gameState.ball.radius,
        0,
        2 * Math.PI
        );
        ctx.fill();

        const isPlayer1 = tournamentGame.player1.userId === user.id
        if (isPlayer1) {
            ctx.strokeStyle = '#0f0';
            ctx.lineWidth = 3;
            ctx.strokeRect(gameState.player1.x - 1, gameState.player1.y - 1, gameState.player1.width + 2, gameState.player1.height + 2);
        } else {
            ctx.strokeStyle = '#0f0';
            ctx.lineWidth = 3;
            ctx.strokeRect(gameState.player2.x - 1, gameState.player2.y - 1, gameState.player2.width + 2, gameState.player2.height + 2);
        }
    }, [tournamentGame])

    const handleMouseMove = (e) => {
        if (!socket) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const mouseY = e.clientY - rect.top;
        const isPlayer1 = user.id === tournamentGame.player1.userId;
        socket.emit("paddleTournamentGameMove", tournamentGame.id, mouseY, isPlayer1);
    }

    const renderPlayerCard = (player) => {
        if (!player) return null;

        const isHost = player.host === true;
        const borderColor = isHost ? 'border-red-600' : 'border-slate-700';
        const avatarStyle = isHost 
            ? 'bg-gradient-to-br from-orange-600 to-red-600 text-white border-2 border-red-500 shadow-lg' 
            : 'bg-slate-800 text-white';
        const nameColor = isHost ? 'text-orange-300' : 'text-white';

        return (
            <div className={`bg-slate-900 border ${borderColor} rounded-lg p-4 flex flex-col items-center shadow hover:shadow-red-600/15 transition-all relative w-40`}>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold mb-2 ${avatarStyle}`}>
                    {player.username[0]?.toUpperCase()}
                </div>
                <div className={`font-semibold ${nameColor}`}>
                    {player.username}
                </div>
                {isHost && (
                    <div className="absolute top-2 right-2">
                        <span className="bg-gradient-to-r from-orange-600 to-red-600 text-white text-xs font-semibold px-2 py-1 rounded border border-red-500 shadow" title="Host">
                            HOST
                        </span>
                    </div>
                )}
            </div>
        );
    };

    const renderMatchups = () => {
        if (!currentTournament) {
            return (
                <div className="text-white text-center">
                    No tournament found
                </div>
            );
        }

        const numberOfPairs = currentTournament.players.length / 2;

        return (
            <div className="grid grid-cols-2">
                {Array.from({ length: numberOfPairs }).map((_, pairIndex) => {
                    const leftPlayer = currentTournament.players[pairIndex * 2];
                    const rightPlayer = currentTournament.players[pairIndex * 2 + 1];

                    return (
                        <div key={pairIndex} className="flex items-center justify-center gap-6 mb-6 col-span-2">
                            {renderPlayerCard(leftPlayer)}
                            <span className="text-3xl font-bold text-orange-400 mx-2 select-none">
                                VS
                            </span>
                            {renderPlayerCard(rightPlayer)}
                        </div>
                    );
                })}
            </div>
        );
    };

    const closeTournament = () => {
        setShowCloseTournamentButton(false);
        socket.emit("removePlayerFromTournament", user.id, currentTournament.id)
    }

    //The !! ensures isWinner is a boolean.
    const isWinner = !!currentRound && currentRound.includes('YOU ARE THE WINNER!!!') && currentRound.includes(user.username);

    return (
        <div className="text-white">
            {
                currentTournament.players.length === 1 && <Confetti/>
            }
            {(!tournamentJustStarted && !tournamentGame) ? (
                <div>
                    <div className="text-center mb-6">
                        <span className={`${isWinner ? 'animate-bounce ' : ''}inline-flex items-center px-4 py-2 bg-gradient-to-r from-slate-800/70 to-slate-700/50 border border-gray-600 text-sm md:text-base text-slate-100 rounded-full font-semibold tracking-wider shadow-sm`}>
                            {currentRound}
                        </span>
                    </div>
                    {renderMatchups()}
                </div>
            ) : (
                <div className="text-center mb-4">
                    <span className={`${isWinner ? 'animate-bounce ' : ''}inline-flex items-center px-4 py-2 bg-gradient-to-r from-slate-800/70 to-slate-700/50 border border-gray-600 text-sm md:text-base text-slate-100 rounded-full font-semibold tracking-wider shadow-sm`}>
                        {currentRound}
                    </span>
                </div>
            )}

            {
                tournamentGame &&
                <div className="max-w-[840px] mx-auto bg-gradient-to-br from-slate-900/80 to-slate-800/60 border border-gray-700 rounded-xl p-4 shadow-xl text-slate-100">
                        <div className="flex items-center justify-between gap-4 mb-4">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full ${tournamentGame.player1.userId === user.id ? 'bg-gradient-to-br from-orange-600 to-red-600' : 'bg-slate-700'} flex items-center justify-center text-white font-bold`}>
                                    {tournamentGame.player1.username[0]?.toUpperCase()}
                                </div>
                                <div className="text-sm">
                                    <div className="font-medium">{tournamentGame.player1.username}</div>
                                </div>
                            </div>

                            <div className="text-center">
                                <div className="text-xs text-slate-300">Score</div>
                                    <div className="text-xl md:text-2xl font-extrabold flex items-center justify-center gap-3">
                                        <span className="text-red-400">{tournamentGame.tournamentGameState.player1.score}</span>
                                        <span className="text-slate-400 font-semibold tracking-wide">VS</span>
                                        <span className="text-red-400">{tournamentGame.tournamentGameState.player2.score}</span>
                                    </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="text-sm text-right">
                                    <div className="font-medium">{tournamentGame.player2.username}</div>
                                </div>
                                <div className={`w-10 h-10 rounded-full ${tournamentGame.player2.userId === user.id ? 'bg-gradient-to-br from-orange-600 to-red-600' : 'bg-slate-700'} flex items-center justify-center text-white font-bold`}>
                                    {tournamentGame.player2.username[0]?.toUpperCase()}
                                </div>
                            </div>
                        </div>
                </div>
            }

            {tournamentGame && (
                <div className="text-red-700 mt-4">
                    <div className="flex justify-center min-w-max">
                        <canvas 
                            className="bg-black border-4 border-gray-700 rounded-lg shadow-2xl cursor-none" 
                            ref={canvasRef} 
                            width={800} 
                            height={400} 
                            id="gameCanvas" 
                            onMouseMove={handleMouseMove}
                            />
                    </div>
                </div>
            )}

            {
                showCloseTournamentButton && 
                <div className="flex justify-center items-center mt-12">
                    <button
                        onClick={closeTournament}
                        className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white font-bold rounded-full shadow-2xl hover:shadow-red-700/40 transition focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2 disabled:opacity-50"
                    >
                        <span className="text-lg md:text-xl tracking-wider text-slate-800">CLOSE TOURNAMENT</span>
                    </button>
                </div>
            }
        </div>
    );
};