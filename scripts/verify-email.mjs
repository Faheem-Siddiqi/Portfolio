import nextEnv from '@next/env';
import nodemailer from 'nodemailer';
import {mailSettings} from '../lib/mail.js';
nextEnv.loadEnvConfig(process.cwd());
const transport=nodemailer.createTransport(mailSettings());
try{await transport.verify();console.log('Gmail SMTP authentication verified. No email was sent.');}
catch(error){console.error('SMTP verification failed:',error.code||'CONNECTION_ERROR');process.exitCode=1;}
finally{transport.close();}
