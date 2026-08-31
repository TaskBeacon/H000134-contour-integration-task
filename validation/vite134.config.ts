import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('.',import.meta.url));
export default defineConfig({root,cacheDir:'E:/Taskbeacon/tmp/cache134-vite',resolve:{alias:{'psyflow-web':fileURLToPath(new URL('./src/index.ts',import.meta.url))}},build:{outDir:'dist134',assetsInlineLimit:0,rollupOptions:{input:fileURLToPath(new URL('./harness134.html',import.meta.url))}},server:{host:'127.0.0.1',port:4194,strictPort:true,fs:{allow:['E:/Taskbeacon']}},preview:{host:'127.0.0.1',port:4194,strictPort:true}});
