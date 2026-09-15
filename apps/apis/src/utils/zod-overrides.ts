import { z } from 'zod';

export const timestampOverride = () => z.iso.datetime();