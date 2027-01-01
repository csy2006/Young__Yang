export default { base:'./',build:{assetsInlineLimit:100000,rollupOptions:{output:{inlineDynamicImports:true},onwarn(warning,warn){if(warning.code!=='MODULE_LEVEL_DIRECTIVE')warn(warning)}}} }
