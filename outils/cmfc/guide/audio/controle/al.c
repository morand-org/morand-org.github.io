#include <stdlib.h>
// alignement global ; c : matrice de coût (K x K), g : trou. Sortie : pour chaque j de b, l'indice i de a associé (-1).
void aligner(const int*a,int n,const int*b,int m,const float*c,int K,float g,int*pa){
 float*p=malloc((m+1)*4),*q=malloc((m+1)*4); unsigned char*t=malloc((size_t)(n+1)*(m+1));
 for(int j=0;j<=m;j++){p[j]=j*g;t[j]=2;}
 for(int i=1;i<=n;i++){q[0]=i*g;t[(size_t)i*(m+1)]=1;
  for(int j=1;j<=m;j++){float d=p[j-1]+c[a[i-1]*K+b[j-1]],u=p[j]+g,l=q[j-1]+g;float v=d;int k=0;if(u<v){v=u;k=1;}if(l<v){v=l;k=2;}q[j]=v;t[(size_t)i*(m+1)+j]=k;}
  float*x=p;p=q;q=x;}
 int i=n,j=m;while(i||j){int k=t[(size_t)i*(m+1)+j];if(i&&j&&k==0){pa[i-1]=j-1;i--;j--;}else if(i&&(k==1||!j)){pa[i-1]=-1;i--;}else j--; }
 free(p);free(q);free(t);}
