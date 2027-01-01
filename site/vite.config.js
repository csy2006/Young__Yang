export default { base:'./',build:{assetsInlineLimit:4096,rollupOptions:{onwarn(warning,warn){if(warning.code!=='MODULE_LEVEL_DIRECTIVE')warn(warning)}}} }
