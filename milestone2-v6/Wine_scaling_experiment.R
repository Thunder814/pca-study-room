# Wine PCA scaling experiment. Uses base R only.
# Run in RStudio using Source. Select the original UCI wine.data file when asked.
args <- commandArgs(trailingOnly = TRUE)
data_file <- if (length(args) >= 1L) args[1] else file.choose()
out_dir <- if (length(args) >= 2L) args[2] else dirname(data_file)
dir.create(out_dir, showWarnings = FALSE, recursive = TRUE)
wine <- read.csv(data_file, header = FALSE)
names(wine) <- c('Cultivar','Alcohol','Malic_acid','Ash',
 'Alcalinity_of_ash','Magnesium','Total_phenols','Flavanoids',
 'Nonflavanoid_phenols','Proanthocyanins','Color_intensity','Hue',
 'OD280_OD315','Proline')
X <- wine[, -1]
stopifnot(nrow(X) == 178L, ncol(X) == 13L,
          all(vapply(X, is.numeric, logical(1))), !anyNA(X),
          all(is.finite(as.matrix(X))), all(vapply(X, sd, numeric(1)) > 0))
X_rescaled <- X
X_rescaled$Proline <- X_rescaled$Proline / 1000
pca_raw_0 <- prcomp(X, center = TRUE, scale. = FALSE)
pca_raw_1 <- prcomp(X_rescaled, center = TRUE, scale. = FALSE)
pca_std_0 <- prcomp(X, center = TRUE, scale. = TRUE)
pca_std_1 <- prcomp(X_rescaled, center = TRUE, scale. = TRUE)
var_pct <- function(p) 100 * p$sdev^2 / sum(p$sdev^2)
A1 <- rbind(Original = var_pct(pca_raw_0)[1:3],
            Proline_div1000 = var_pct(pca_raw_1)[1:3])
colnames(A1) <- paste0('PC', 1:3)
# The union of the three largest absolute PC1 coefficients from each fit.
# This need not contain exactly five variables.
vars <- union(names(sort(abs(pca_raw_0$rotation[,1]), decreasing=TRUE))[1:3],
              names(sort(abs(pca_raw_1$rotation[,1]), decreasing=TRUE))[1:3])
A2 <- data.frame(Variable=vars,
 Original_PC1=pca_raw_0$rotation[vars,1],
 Rescaled_PC1=pca_raw_1$rotation[vars,1],row.names=NULL)
A2 <- A2[order(abs(A2$Rescaled_PC1),decreasing=TRUE),]
# Absolute coefficients avoid arbitrary sign choices in a presentation table.
A2_abs <- data.frame(Variable=A2$Variable,
 Original_abs_PC1=abs(A2$Original_PC1),
 Rescaled_abs_PC1=abs(A2$Rescaled_PC1))
p <- ncol(pca_std_0$rotation)
signs <- vapply(seq_len(p),function(k) {
 if (sum(pca_std_0$rotation[,k] * pca_std_1$rotation[,k]) < 0) -1 else 1
},numeric(1))
aligned_rotation <- sweep(pca_std_1$rotation,2,signs,'*')
aligned_scores <- sweep(pca_std_1$x,2,signs,'*')
B <- data.frame(Metric=c('Max absolute sdev difference',
 'Max absolute explained variance difference (percentage points)',
 'Max absolute coefficient difference (sign aligned)',
 'Max absolute score difference (sign aligned)'),
 Value=c(max(abs(pca_std_0$sdev-pca_std_1$sdev)),
 max(abs(var_pct(pca_std_0)-var_pct(pca_std_1))),
 max(abs(pca_std_0$rotation-aligned_rotation)),
 max(abs(pca_std_0$x-aligned_scores))))
# 1e-10 is a practical absolute tolerance for these numerical quantities in this dataset.
# It is not the definition of machine precision or a universal PCA tolerance.
tolerance <- 1e-10
stopifnot(all(B$Value < tolerance))
# Wine has separated eigenvalues, so individual axes can be compared after sign alignment.
# In repeated-eigenvalue subspaces, compare subspaces rather than individual vectors.
std_eigenvalues <- pca_std_0$sdev^2
stopifnot(min(abs(diff(std_eigenvalues))) > 1e-8)
PVE12 <- data.frame(Method=c('Unstandardised','Standardised'),
 Original=c(sum(var_pct(pca_raw_0)[1:2]),sum(var_pct(pca_std_0)[1:2])),
 Proline_div1000=c(sum(var_pct(pca_raw_1)[1:2]),sum(var_pct(pca_std_1)[1:2])))
write.csv(A1,file.path(out_dir,'A1_component_variance_percent.csv'),row.names=TRUE)
write.csv(A2,file.path(out_dir,'A2_signed_PC1_coefficients.csv'),row.names=FALSE)
write.csv(A2_abs,file.path(out_dir,'A2_absolute_PC1_coefficients.csv'),row.names=FALSE)
write.csv(B,file.path(out_dir,'B_standardised_differences.csv'),row.names=FALSE)
write.csv(PVE12,file.path(out_dir,'PC1_PC2_cumulative_percent.csv'),row.names=FALSE)
report <- capture.output({
 cat('R version:',R.version.string,'\n')
 cat('Data:',nrow(X),'wines;',ncol(X),'numeric measurements\n')
 cat('\n[A1] Unstandardised component variance (%)\n');print(round(A1,6))
 cat('\n[A2] Signed PC1 coefficients, union of top 3 variables from each fit\n');print(A2,digits=9,row.names=FALSE)
 cat('\n[A2 absolute] Presentation coefficients\n');print(A2_abs,digits=9,row.names=FALSE)
 cat('\n[B] Standardised PCA differences\n');print(B,digits=12,row.names=FALSE)
 cat('\nSign flips:',if(any(signs<0)) paste0('PC',which(signs<0),collapse=', ') else 'None','\n')
 cat('\nPC1 + PC2 cumulative explained variance (%)\n');print(PVE12,digits=10,row.names=FALSE)
 cat('\nMax absolute difference between standardised input matrices:',max(abs(scale(X)-scale(X_rescaled))),'\n')
 cat('Proline variance after/before:',var(X_rescaled$Proline)/var(X$Proline),'\n')
 cat('Largest raw PC1 coefficient before:',names(which.max(abs(pca_raw_0$rotation[,1]))),'\n')
 cat('Largest raw PC1 coefficient after:',names(which.max(abs(pca_raw_1$rotation[,1]))),'\n')
 cat('Minimum gap between standardised eigenvalues:',min(abs(diff(std_eigenvalues))),'\n')
 cat('All standardised differences <',tolerance,':',all(B$Value<tolerance),'\n')
})
writeLines(report,file.path(out_dir,'R_results.txt'))
cat(paste(report,collapse='\n'),'\n')
