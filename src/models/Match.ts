import mongoose, { Document, Schema } from 'mongoose';
import { IRound, MatchStatus } from '../types';

export interface IMatch extends Document {
  players: [mongoose.Types.ObjectId, mongoose.Types.ObjectId];
  rounds: IRound[];
  status: MatchStatus;
  winner: mongoose.Types.ObjectId | null;
  createdAt: Date;
}

const RoundSchema = new Schema<IRound>({
  round: {
    type: Number,
    required: true,
  },
  move1: {
    type: String,
    required: true,
    enum: ['rock', 'paper', 'scissors'],
  },
  move2: {
    type: String,
    required: true,
    enum: ['rock', 'paper', 'scissors'],
  },
  winner: {
    type: String,
    default: null,
  },
}, { _id: false });

const MatchSchema = new Schema<IMatch>({
  players: {
    type: [{ type: Schema.Types.ObjectId, ref: 'Player' }],
    required: true,
    validate: {
      validator: function (v: mongoose.Types.ObjectId[]) {
        return v.length === 2;
      },
      message: 'A match must have exactly 2 players',
    },
  },
  rounds: {
    type: [RoundSchema],
    default: [],
  },
  status: {
    type: String,
    enum: ['playing', 'finished'],
    default: 'playing',
  },
  winner: {
    type: Schema.Types.ObjectId,
    ref: 'Player',
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export const Match = mongoose.model<IMatch>('Match', MatchSchema);
