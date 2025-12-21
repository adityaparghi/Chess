import { Chess } from "chess.js";
import { WebSocket } from "ws";
import { GAME_OVER, INIT_GAME, MOVE } from "./messages";



export class Game {
    public player1 : WebSocket;
    public player2 : WebSocket;
    public board  : Chess;
    // private board : string;
    // private moves : string[];
    private startTime : Date;
    private moveCount = 0; // valid moves


    constructor(player1: WebSocket, player2: WebSocket){
        this.player1 = player1;
        this.player2 = player2;
        this.board = new Chess();
        this.startTime = new Date(); 
        this.player1.send(JSON.stringify({ 
            type: INIT_GAME,
            payload: {
                color: "white",
            }
        }));
        this.player2.send(JSON.stringify({ 
            type: INIT_GAME,
            payload: {
                color: "black",
            }
        }));
    }

    makeMove(socket: WebSocket, move: {
        from: string,
        to: string,
    }){
        //validation of typers of moves using zod

        if(this.moveCount % 2 === 0 && socket !== this.player1){
            return; // not this users turn
        }
        if(this.moveCount  % 2 === 1 && socket !== this.player2){
            return; // not this users turn
        }

        try {
            this.board.move(move); //upadte the board
        } catch (e) {
            return;
        }

        if(this.board.isGameOver()){
            //send game over message to both players
            this.player1.emit("message", JSON.stringify({
                type: GAME_OVER,
                payload: {
                    winner : this.board.turn() === "w" ? "black" : "white",
                }
            }));

            this.player2.emit("message", JSON.stringify({
                type: GAME_OVER,
                payload: {
                    winner : this.board.turn() === "w" ? "black" : "white",
                }
            }));
            return;
        } 

        if(this.moveCount  % 2 === 0){
            //white just moved
            this.player2.send(JSON.stringify({
                type: MOVE,
                payload: move
            }));
        }else{
            this.player1.send(JSON.stringify({
                type: MOVE,
                payload: move
            }));
        }
        this.moveCount++;
        //is it this users move
        // is the movbe valid
        //update board state
        //push the board to array
        //check if gamne is over
        // send updated board to the both users

    }
}