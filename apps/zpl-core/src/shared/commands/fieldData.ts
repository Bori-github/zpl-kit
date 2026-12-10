import { defineCommand } from './base';

export const fieldData = defineCommand((text: string) => `^FD${text}^FS`);
