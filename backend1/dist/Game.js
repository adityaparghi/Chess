"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Game = void 0;
const chess_js_1 = require("chess.js");
const messages_1 = require("./messages");
class Game {
    constructor(player1, player2) {
        this.moveCount = 0; // valid moves
        this.player1 = player1;
        this.player2 = player2;
        this.board = new chess_js_1.Chess();
        this.startTime = new Date();
        this.player1.send(JSON.stringify({
            type: messages_1.INIT_GAME,
            payload: {
                color: "white",
            }
        }));
        this.player2.send(JSON.stringify({
            type: messages_1.INIT_GAME,
            payload: {
                color: "black",
            }
        }));
    }
    makeMove(socket, move) {
        //validation of typers of moves using zod
        if (this.moveCount % 2 === 0 && socket !== this.player1) {
            return; // not this users turn
        }
        if (this.moveCount % 2 === 1 && socket !== this.player2) {
            return; // not this users turn
        }
        try {
            this.board.move(move); //upadte the board
        }
        catch (e) {
            return;
        }
        if (this.board.isGameOver()) {
            //send game over message to both players
            this.player1.emit("message", JSON.stringify({
                type: messages_1.GAME_OVER,
                payload: {
                    winner: this.board.turn() === "w" ? "black" : "white",
                }
            }));
            this.player2.emit("message", JSON.stringify({
                type: messages_1.GAME_OVER,
                payload: {
                    winner: this.board.turn() === "w" ? "black" : "white",
                }
            }));
            return;
        }
        if (this.moveCount % 2 === 0) {
            //white just moved
            this.player2.send(JSON.stringify({
                type: messages_1.MOVE,
                payload: move
            }));
        }
        else {
            this.player1.send(JSON.stringify({
                type: messages_1.MOVE,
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
exports.Game = Game;
