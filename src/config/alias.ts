import path from 'path';
import { addAlias } from 'module-alias';

addAlias('@root', path.resolve(__dirname, '..'));
addAlias('@src', path.resolve(__dirname, '../../src'));
addAlias('@scenes', path.resolve(__dirname, '../scenes'));
addAlias('@services', path.resolve(__dirname, '../services'));
addAlias('@interfaces', path.resolve(__dirname, '../interfaces'));
