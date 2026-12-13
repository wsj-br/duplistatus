module.exports = {
  hooks: {
    readPackage(pkg) {
      // Force copy-webpack-plugin to use serialize-javascript 7.0.5
      if (pkg.dependencies && pkg.dependencies['serialize-javascript']) {
        pkg.dependencies['serialize-javascript'] = '^7.0.5';
      }
      // image-size is archived at 2.0.2 with no patched release (GHSA-w3rx-r6r6-pgpr,
      // GHSA-5p2g-fcmc-qvqq). Use the API-compatible community fork.
      if (pkg.dependencies && pkg.dependencies['image-size']) {
        pkg.dependencies['image-size'] = 'npm:image-size-next@2.1.1';
      }
      return pkg;
    }
  }
};
